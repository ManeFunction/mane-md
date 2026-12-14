// Markdown preview caret sync (LivePlugin script for Rider / any IntelliJ IDE).
// Publishes the caret line of the active .md editor at http://127.0.0.1:63399/caret
// so a local Mane MarkDown preview (live-preview.js) can scroll to match.
// Run it from the LivePlugin tool window; enable "Run Plugins on IDE Start" to keep it on.

import com.intellij.openapi.editor.EditorFactory
import com.intellij.openapi.editor.event.CaretEvent
import com.intellij.openapi.editor.event.CaretListener
import com.intellij.openapi.fileEditor.FileDocumentManager
import com.intellij.openapi.util.Disposer
import com.sun.net.httpserver.HttpServer
import liveplugin.show
import java.net.InetSocketAddress
import java.util.concurrent.atomic.AtomicLong
import java.util.concurrent.atomic.AtomicReference

val port = 63399
val seq = AtomicLong(0)
val state = AtomicReference("""{"path":"","line":0,"seq":0}""")

fun jsonString(s: String) = "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"") + "\""

EditorFactory.getInstance().eventMulticaster.addCaretListener(object : CaretListener {
    override fun caretPositionChanged(event: CaretEvent) {
        val file = FileDocumentManager.getInstance().getFile(event.editor.document) ?: return
        if (file.extension?.lowercase() != "md") return
        val line = event.newPosition.line
        state.set("""{"path":${jsonString(file.path)},"line":$line,"seq":${seq.incrementAndGet()}}""")
    }
}, pluginDisposable)

val server = HttpServer.create(InetSocketAddress("127.0.0.1", port), 0)
server.createContext("/caret") { ex ->
    val origin = ex.requestHeaders.getFirst("Origin") ?: ""
    val host = ex.requestHeaders.getFirst("Host") ?: ""
    // Only local pages may read it. The Host check stops DNS rebinding: a rebound page
    // sends its own domain as Host, and a same-origin fetch sends no Origin.
    val localHost = host == "127.0.0.1:$port" || host == "localhost:$port"
    val localOrigin = origin.isEmpty() || Regex("""^https?://(localhost|127\.0\.0\.1)(:\d+)?$""").matches(origin)
    if (localHost && localOrigin) {
        if (origin.isNotEmpty()) ex.responseHeaders.add("Access-Control-Allow-Origin", origin)
        ex.responseHeaders.add("Content-Type", "application/json")
        ex.responseHeaders.add("Cache-Control", "no-store")
        val body = state.get().toByteArray()
        ex.sendResponseHeaders(200, body.size.toLong())
        ex.responseBody.use { it.write(body) }
    } else {
        ex.sendResponseHeaders(403, -1)
        ex.close()
    }
}
server.start()
Disposer.register(pluginDisposable) { server.stop(0) }

show("Markdown caret sync on 127.0.0.1:$port")
