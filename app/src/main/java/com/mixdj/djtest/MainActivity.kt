package com.mixdj.djtest

import android.app.Activity
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.SeekBar
import android.widget.TextView
import android.graphics.Color
import android.graphics.Typeface
import java.util.Locale

class MainActivity : Activity(), TextToSpeech.OnInitListener {
    private var tts: TextToSpeech? = null
    private var ready = false
    private var enabled = true
    private lateinit var status: TextView
    private lateinit var log: TextView
    private lateinit var root: LinearLayout
    private var rate = 1.0f

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        tts = TextToSpeech(this, this)
        buildUi()
    }

    private fun buildUi() {
        root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 20)
            setBackgroundColor(Color.rgb(8, 13, 27))
        }
        val scroll = ScrollView(this)
        val content = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        scroll.addView(content)
        content.addView(label("MIXDJ", 34, Color.WHITE, true))
        content.addView(label("DJ VOICE LAB  •  VERSIÓN DE PRUEBA", 12, Color.rgb(36,198,220), true))
        content.addView(space(22))
        content.addView(panelTitle("ESTADO DE LA LOCUTORA"))
        status = label("Inicializando voz del dispositivo…", 15, Color.LTGRAY, false)
        content.addView(status)
        content.addView(space(18))
        content.addView(panelTitle("PRUEBAS DE VOZ"))
        content.addView(actionButton("▶  Probar presentación", "¡Buenas, buenas! Bienvenidos a MixDj. Soy su DJ virtual y hoy tenemos música para levantar el ánimo. ¡Vamos con todo!"))
        content.addView(actionButton("♫  Presentar canción", "A continuación llega un tema para cantar a todo pulmón. Suba el volumen y disfrute esta canción."))
        content.addView(actionButton("⚡  Animar la sesión", "¡Eso es! Que no se apague la energía. Seguimos conectados, disfrutando cada canción."))
        content.addView(actionButton("🎙  Comentario entre canciones", "Mientras llega el siguiente tema, cuénteme: ¿cómo va esa energía por ahí?"))
        content.addView(space(14))
        content.addView(panelTitle("MENSAJE PERSONALIZADO"))
        val input = android.widget.EditText(this).apply {
            hint = "Escriba un mensaje para la DJ…"
            setHintTextColor(Color.GRAY)
            setTextColor(Color.WHITE)
            textSize = 15f
            setPadding(14, 12, 14, 12)
            setBackgroundColor(Color.rgb(24, 32, 52))
        }
        content.addView(input)
        val send = button("DECIR MENSAJE").apply { setOnClickListener { speak(input.text.toString()) } }
        content.addView(send)
        content.addView(space(14))
        content.addView(panelTitle("VELOCIDAD DE VOZ"))
        val speed = SeekBar(this).apply {
            max = 15
            progress = 5
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(seekBar: SeekBar?, p: Int, fromUser: Boolean) {
                    rate = 0.7f + p * 0.1f
                    tts?.setSpeechRate(rate)
                }
                override fun onStartTrackingTouch(seekBar: SeekBar?) {}
                override fun onStopTrackingTouch(seekBar: SeekBar?) {}
            })
        }
        content.addView(speed)
        content.addView(space(12))
        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        row.addView(button("PAUSAR / REANUDAR").apply {
            setOnClickListener {
                enabled = !enabled
                if (!enabled) tts?.stop()
                status.text = if (enabled) "Locutora activada" else "Locutora pausada"
            }
        }, LinearLayout.LayoutParams(0, -2, 1f))
        row.addView(button("DETENER").apply { setOnClickListener { tts?.stop(); status.text = "Voz detenida" } },
            LinearLayout.LayoutParams(0, -2, 1f))
        content.addView(row)
        content.addView(space(20))
        content.addView(panelTitle("REGISTRO DE PRUEBA"))
        log = label("Aquí aparecerán las intervenciones ejecutadas.", 13, Color.LTGRAY, false)
        content.addView(log)
        content.addView(space(20))
        content.addView(label("La voz disponible depende de los motores de síntesis instalados en Android.", 11, Color.GRAY, false))
        root.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        setContentView(root)
    }

    private fun actionButton(title: String, message: String): Button =
        button(title).apply { setOnClickListener { speak(message) } }

    private fun speak(message: String) {
        val text = message.trim()
        if (text.isEmpty()) { status.text = "Escriba un mensaje primero."; return }
        if (!enabled) { status.text = "Active la locutora para hablar."; return }
        if (!ready) { status.text = "El motor de voz todavía no está listo."; return }
        tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "mixdj-" + System.currentTimeMillis())
        log.text = "• " + text + "\n\n" + log.text
        status.text = "Reproduciendo intervención"
    }

    override fun onInit(result: Int) {
        if (result == TextToSpeech.SUCCESS) {
            val engine = tts ?: return
            val mx = engine.setLanguage(Locale("es", "MX"))
            if (mx == TextToSpeech.LANG_MISSING_DATA || mx == TextToSpeech.LANG_NOT_SUPPORTED) {
                engine.setLanguage(Locale("es", "US"))
            }
            engine.setSpeechRate(rate)
            ready = true
            runOnUiThread { if (::status.isInitialized) status.text = "Locutora lista • Español latino (voz del dispositivo)" }
        } else {
            runOnUiThread { if (::status.isInitialized) status.text = "No se pudo iniciar el motor de voz de Android." }
        }
    }

    private fun label(text: String, size: Int, color: Int, bold: Boolean): TextView =
        TextView(this).apply {
            this.text = text; textSize = size.toFloat(); setTextColor(color)
            if (bold) setTypeface(null, Typeface.BOLD)
            setPadding(0, 7, 0, 7)
        }

    private fun panelTitle(text: String) = label(text, 13, Color.rgb(36,198,220), true)
    private fun space(height: Int) = View(this).apply { layoutParams = LinearLayout.LayoutParams(1, height) }
    private fun button(text: String) = Button(this).apply {
        this.text = text; textSize = 12f; isAllCaps = false
        setTextColor(Color.WHITE); setBackgroundColor(Color.rgb(27, 49, 79))
        setPadding(8, 10, 8, 10)
    }

    override fun onDestroy() {
        tts?.stop()
        tts?.shutdown()
        tts = null
        super.onDestroy()
    }
}
