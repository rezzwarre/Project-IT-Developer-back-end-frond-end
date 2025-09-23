const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Array to store the conversation history
let conversationHistory = [];
/**
 * Appends a new message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msgDiv = document.createElement('div');
  msgDiv.classList.add('message', sender);
  // Use textContent to prevent XSS vulnerabilities
  msgDiv.textContent = text;
  chatBox.appendChild(msgDiv);
  // Scroll to the bottom of the chat box to show the latest message
  chatBox.scrollTop = chatBox.scrollHeight;
  return msgDiv;
}
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return; // Don't send empty messages
  }

  // 1. Add the user's message to the chat box
  appendMessage('user', userMessage);
  input.value = ''; // Clear the input field

  // Add the user's message to the conversation history
  conversationHistory.push({ role: 'user', message: userMessage });

  // 2. Show a temporary "Thinking..." message
  const thinkingMessage = appendMessage('bot', 'thinking...');

  try {
    // 3. Send the user's message to the backend API
    const response = await fetch('/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: conversationHistory,
      }),
    });

    if (!response.ok) {
      // Try to get a more specific error from the server response body
      const errorData = await response.json().catch(() => null);
      const errorMessage = errorData?.message || `HTTP error! Status: ${response.status}`;
      throw new Error(errorMessage);
    }

    const data = await response.json();

    // 4. Replace the "Thinking..." message with the AI's reply
    if (data && data.success && data.data) {
      thinkingMessage.textContent = data.data;
      // Add the AI's response to the conversation history
      conversationHistory.push({ role: 'model', message: data.data });
    } else {
      thinkingMessage.textContent = 'Sorry, the server returned an invalid response.';
      // If the server didn't provide a valid response, remove the last user message from history
      conversationHistory.pop();
    }
  } catch (error) {
    console.error('Failed to get response:', error);
    thinkingMessage.textContent = `Sorry, an error occurred: ${error.message}`;
    // If the request failed, remove the last user message from history so it can be resent
    conversationHistory.pop();
  }
});
