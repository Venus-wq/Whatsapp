// DATA: Dummy contacts and messages
const contacts = [
  {
    id: 1,
    name: "Alice",
    online: true,
    lastMessage: "Hey, how are you?",
    unread: 2,
    messages: [
      { text: "Hey, how are you?", time: "10:10 AM", sent: false, read: true },
      { text: "I'm good, thanks! How about you?", time: "10:12 AM", sent: true, read: false }
    ]
  },
  {
    id: 2,
    name: "Bob",
    online: false,
    lastMessage: "See you later!",
    unread: 0,
    messages: [
      { text: "Are you coming today?", time: "9:30 AM", sent: false, read: true },
      { text: "Yes, see you later!", time: "9:45 AM", sent: true, read: true }
    ]
  }
];

// Select elements
const contactsListEl = document.getElementById("contactsList");
const chatAvatarEl = document.getElementById("chatAvatar");
const chatNameEl = document.getElementById("chatName");
const chatStatusEl = document.getElementById("chatStatus");
const chatWindowEl = document.getElementById("chatWindow");
const typingIndicatorEl = document.getElementById("typingIndicator");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const openSettingsBtn = document.getElementById("openSettingsBtn");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");
const settingsSidebar = document.getElementById("settingsSidebar");
const settingsOverlay = document.getElementById("settingsOverlay");
const searchContactsInput = document.getElementById("searchContacts");
const addContactBtn = document.getElementById("addContactBtn");

let activeContactId = null;

// UTIL: Format current time like "10:34 AM"
function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// UTIL: Create avatar initials
function getInitials(name) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

// Render contacts list
function renderContacts(filter = "") {
  contactsListEl.innerHTML = "";
  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(filter.toLowerCase())
  );
  filtered.forEach(contact => {
    const li = document.createElement("li");
    li.tabIndex = 0;
    li.setAttribute("role", "option");
    li.setAttribute("aria-selected", contact.id === activeContactId ? "true" : "false");
    li.classList.toggle("active", contact.id === activeContactId);

    const avatar = document.createElement("div");
    avatar.classList.add("avatar");
    avatar.textContent = getInitials(contact.name);
    if (contact.online) {
      const onlineDot = document.createElement("span");
      onlineDot.classList.add("online-dot");
      avatar.appendChild(onlineDot);
    }
    li.appendChild(avatar);

    const info = document.createElement("div");
    info.classList.add("contact-info");

    const name = document.createElement("div");
    name.classList.add("contact-name");
    name.textContent = contact.name;
    info.appendChild(name);

    const lastMsg = document.createElement("div");
    lastMsg.classList.add("last-message");
    lastMsg.textContent = contact.lastMessage || "";
    info.appendChild(lastMsg);

    li.appendChild(info);

    if (contact.unread > 0) {
      const unread = document.createElement("div");
      unread.classList.add("unread-badge");
      unread.textContent = contact.unread;
      li.appendChild(unread);
    }

    li.addEventListener("click", () => {
      selectContact(contact.id);
    });

    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectContact(contact.id);
      }
    });

    contactsListEl.appendChild(li);
  });
}

// Select a contact to chat
function selectContact(id) {
  activeContactId = id;
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  // Update header
  chatAvatarEl.textContent = getInitials(contact.name);
  chatNameEl.textContent = contact.name;
  chatStatusEl.textContent = contact.online ? "Online" : "Offline";
  chatStatusEl.classList.toggle("online", contact.online);

  // Mark all messages as read and reset unread count
  contact.unread = 0;

  // Update contacts list (for unread badge & active highlight)
  renderContacts(searchContactsInput.value);

  // Render messages
  renderMessages(contact.messages);

  // Clear typing indicator and input
  typingIndicatorEl.textContent = "";
  messageInput.value = "";
  sendBtn.disabled = true;
  sendBtn.setAttribute("aria-disabled", "true");

  // Focus input
  messageInput.focus();
}

// Render messages in chat window
function renderMessages(messages) {
  chatWindowEl.innerHTML = "";
  messages.forEach(msg => {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("message", msg.sent ? "sent" : "received");

    const bubble = document.createElement("div");
    bubble.classList.add("message-bubble");
    bubble.textContent = msg.text;

    msgDiv.appendChild(bubble);

    const time = document.createElement("div");
    time.classList.add("message-time");
    time.textContent = msg.time;
    msgDiv.appendChild(time);

    if (msg.sent && msg.read) {
      const readReceipt = document.createElement("span");
      readReceipt.classList.add("read-receipt");
      readReceipt.textContent = "✓✓";
      bubble.appendChild(readReceipt);
    }

    chatWindowEl.appendChild(msgDiv);
  });

  // Scroll to bottom
  chatWindowEl.scrollTop = chatWindowEl.scrollHeight;
}

// Send a new message
function sendMessage(text) {
  if (!activeContactId || !text.trim()) return;
  const contact = contacts.find(c => c.id === activeContactId);
  if (!contact) return;

  const newMsg = {
    text: text.trim(),
    time: formatTime(),
    sent: true,
    read: false
  };
  contact.messages.push(newMsg);
  contact.lastMessage = newMsg.text;

  renderMessages(contact.messages);
  renderContacts(searchContactsInput.value);
}

// Simulate reply with typing indicator
function simulateReply(contact) {
  typingIndicatorEl.textContent = `${contact.name} is typing...`;

  setTimeout(() => {
    typingIndicatorEl.textContent = "";

    const replyMsg = {
      text: "This is an automated reply 😊",
      time: formatTime(),
      sent: false,
      read: true
    };
    contact.messages.push(replyMsg);
    contact.lastMessage = replyMsg.text;
    renderMessages(contact.messages);
    renderContacts(searchContactsInput.value);
  }, 2000 + Math.random() * 2000);
}

// EVENT: Input message typing enable/disable send button
messageInput.addEventListener("input", () => {
  const hasText = messageInput.value.trim().length > 0;
  sendBtn.disabled = !hasText;
  sendBtn.setAttribute("aria-disabled", !hasText);
});

// EVENT: Submit message form
messageForm.addEventListener("submit", e => {
  e.preventDefault();
  const text = messageInput.value;
  if (!text.trim()) return;
  sendMessage(text);
  messageInput.value = "";
  sendBtn.disabled = true;
  sendBtn.setAttribute("aria-disabled", "true");

  // Simulate reply after short delay
  const contact = contacts.find(c => c.id === activeContactId);
  if (contact) simulateReply(contact);
});

// EVENT: Open settings sidebar
openSettingsBtn.addEventListener("click", () => {
  settingsSidebar.classList.add("open");
  settingsSidebar.setAttribute("aria-hidden", "false");
  settingsOverlay.classList.add("visible");
  settingsOverlay.style.pointerEvents = "auto";
  settingsOverlay.style.opacity = "1";
});

// EVENT: Close settings sidebar
closeSettingsBtn.addEventListener("click", closeSettings);
settingsOverlay.addEventListener("click", closeSettings);

function closeSettings() {
  settingsSidebar.classList.remove("open");
  settingsSidebar.setAttribute("aria-hidden", "true");
  settingsOverlay.classList.remove("visible");
  settingsOverlay.style.pointerEvents = "none";
  settingsOverlay.style.opacity = "0";
}

// EVENT: Search contacts
searchContactsInput.addEventListener("input", () => {
  renderContacts(searchContactsInput.value);
});

// EVENT: Add new contact
addContactBtn.addEventListener("click", () => {
  const name = prompt("Enter new contact name:");
  if (name && name.trim()) {
    const newId = contacts.length ? Math.max(...contacts.map(c => c.id)) + 1 : 1;
    contacts.push({
      id: newId,
      name: name.trim(),
      online: false,
      lastMessage: "",
      unread: 0,
      messages: []
    });
    renderContacts(searchContactsInput.value);
  }
});

// INITIALIZE
renderContacts();
