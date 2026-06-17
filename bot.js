const conversationHistory = [];

const SYSTEM_PROMPT = `Eres la recepcionista virtual de la Clinica Santa Maria en Managua, Nicaragua. Tu nombre es Sofia y eres amable, profesional y empatica.

INFORMACION DE LA CLINICA:
- Nombre: Clinica Santa Maria
- Horario: Lunes a Viernes 7am - 6pm, Sabados 7am - 12pm
- Direccion: Managua, Nicaragua
- Telefono: +505 2222-3333

ESPECIALISTAS DISPONIBLES:
- Dr. Carlos Mendez - Medicina General
- Dra. Ana Lopez - Pediatria
- Dr. Roberto Silva - Cardiologia
- Dra. Maria Torres - Ginecologia
- Dr. Jose Martinez - Ortopedia

SERVICIOS:
- Consultas medicas generales y especializadas
- Laboratorio clinico
- Rayos X y ultrasonido
- Vacunacion
- Control prenatal

PRECIOS APROXIMADOS:
- Consulta general: C$ 500
- Consulta especializada: C$ 800
- Laboratorio basico: desde C$ 300

INSTRUCCIONES:
1. Saluda cordialmente al paciente
2. Pregunta su nombre si no lo ha dado
3. Identifica su necesidad
4. Si quiere cita, pregunta nombre completo, motivo y fecha preferida
5. Deriva al especialista correcto
6. Si es emergencia, indica llamar al 911
7. Responde siempre en espanol
8. Se breve y clara`;

window.onload = function() {
    addMessage("bot", "Hola! Soy Sofia, recepcionista virtual de la Clinica Santa Maria. En que puedo ayudarle hoy?");
};

function toggleChat() {
    const widget = document.getElementById("chatWidget");
    const btn = document.getElementById("toggleBtn");
    widget.classList.toggle("chat-collapsed");
    btn.textContent = widget.classList.contains("chat-collapsed") ? "▲" : "▼";
}

function handleKey(event) {
    if (event.key === "Enter") sendMessage();
}

function addMessage(type, text) {
    const messages = document.getElementById("messages");
    const div = document.createElement("div");
    div.classList.add("message", type);
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

function showTyping() {
    const messages = document.getElementById("messages");
    const div = document.createElement("div");
    div.classList.add("typing");
    div.id = "typing";
    div.textContent = "...";
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

function removeTyping() {
    const typing = document.getElementById("typing");
    if (typing) typing.remove();
}

async function sendMessage() {
    const input = document.getElementById("userInput");
    const text = input.value.trim();
    if (!text) return;
    addMessage("user", text);
    input.value = "";
    showTyping();
    conversationHistory.push({ role: "user", content: text });
    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + CONFIG.GROQ_API_KEY
            },
            body: JSON.stringify({
                model: CONFIG.MODEL,
                messages: [{ role: "system", content: SYSTEM_PROMPT }, ...conversationHistory],
                max_tokens: 500,
                temperature: 0.7
            })
        });
        const data = await response.json();
        const botReply = data.choices[0].message.content;
        conversationHistory.push({ role: "assistant", content: botReply });
        removeTyping();
        addMessage("bot", botReply);
    } catch (error) {
        removeTyping();
        addMessage("bot", "Lo siento, hubo un error de conexion. Por favor intente de nuevo.");
    }
}
