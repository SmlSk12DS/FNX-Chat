// Chat.js - Полная система чата FNX
let currentChat = null;
let messages = [];
let groups = [];
let channels = [];
let typingUsers = new Set();
let activeUsers = new Set();

// Инициализация чата
document.addEventListener('DOMContentLoaded', function() {
    setupChatListeners();
    loadChatData();
    setupEventListeners();
    updateUserInterface();
    setupTypingIndicator();
    setupVoiceCall();
    setupVideoCall();
    setupFileSharing();
    setupEmojiPicker();
});

// Настройка обработчиков чата
function setupChatListeners() {
    // Поиск
    const chatSearch = document.getElementById('chatSearch');
    if (chatSearch) {
        chatSearch.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            filterChats(searchTerm);
        });
    }
    
    // Отправка сообщения по Enter
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
        
        // Индикатор набора текста
        messageInput.addEventListener('input', function() {
            if (currentChat && this.value.trim().length > 0) {
                sendTypingIndicator();
            }
        });
    }
    
    // Закрытие dropdown тем
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.theme-selector')) {
            const dropdown = document.getElementById('themesDropdown');
            if (dropdown) dropdown.style.display = 'none';
        }
    });
}

// Настройка индикатора набора текста
function setupTypingIndicator() {
    // Симуляция других пользователей
    setInterval(() => {
        if (currentChat && Math.random() > 0.7) {
            const users = userDB.getAllUsers();
            const randomUser = users[Math.floor(Math.random() * users.length)];
            if (randomUser && randomUser.id !== currentUser.id) {
                showTypingIndicator(randomUser.username);
                setTimeout(() => hideTypingIndicator(), 2000);
            }
        }
    }, 10000);
}

function sendTypingIndicator() {
    if (currentChat) {
        // В реальном приложении здесь будет отправка на сервер
        console.log(`${currentUser.username} печатает...`);
    }
}

function showTypingIndicator(username) {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.innerHTML = `<i class="fas fa-pencil-alt"></i> ${username} печатает...`;
        typingIndicator.style.display = 'block';
        
        setTimeout(() => {
            typingIndicator.style.display = 'none';
        }, 3000);
    }
}

function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.style.display = 'none';
    }
}

// Настройка голосового вызова
function setupVoiceCall() {
    // Инициализация WebRTC будет здесь
    console.log('Voice call system ready');
}

// Настройка видео вызова
function setupVideoCall() {
    // Инициализация WebRTC будет здесь
    console.log('Video call system ready');
}

// Настройка обмена файлами
function setupFileSharing() {
    // Инициализация загрузки файлов
    console.log('File sharing system ready');
}

// Настройка выбора эмодзи
function setupEmojiPicker() {
    // Инициализация эмодзи-пикера
    console.log('Emoji picker ready');
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Кнопка отправки сообщения
    const sendBtn = document.querySelector('.send-btn');
    if (sendBtn) {
        sendBtn.addEventListener('click', sendMessage);
    }
    
    // Кнопки звонков
    const voiceCallBtn = document.querySelector('[onclick="startVoiceCall()"]');
    const videoCallBtn = document.querySelector('[onclick="startVideoCall()"]');
    
    if (voiceCallBtn) voiceCallBtn.addEventListener('click', startVoiceCall);
    if (videoCallBtn) videoCallBtn.addEventListener('click', startVideoCall);
    
    // Кнопки действий с чатом
    const chatInfoBtn = document.querySelector('[onclick="showChatInfo()"]');
    const chatMenuBtn = document.querySelector('[onclick="showChatMenu()"]');
    
    if (chatInfoBtn) chatInfoBtn.addEventListener('click', showChatInfo);
    if (chatMenuBtn) chatMenuBtn.addEventListener('click', showChatMenu);
    
    // Кнопки ввода
    const emojiBtn = document.querySelector('[onclick="toggleEmojiPicker()"]');
    const attachBtn = document.querySelector('[onclick="attachFile()"]');
    const voiceBtn = document.querySelector('[onclick="recordVoice()"]');
    
    if (emojiBtn) emojiBtn.addEventListener('click', toggleEmojiPicker);
    if (attachBtn) attachBtn.addEventListener('click', attachFile);
    if (voiceBtn) voiceBtn.addEventListener('click', recordVoice);
}

// Обновление интерфейса
function updateUserInterface() {
    const currentUser = userDB.getCurrentUser();
    if (currentUser) {
        document.getElementById('userDisplayName').textContent = currentUser.username;
        document.getElementById('userAvatar').textContent = currentUser.avatar;
        document.getElementById('modalUserName').textContent = currentUser.username;
        document.getElementById('modalUserAvatar').textContent = currentUser.avatar;
        
        const theme = currentUser.settings?.theme || 'red';
        selectTheme(theme);
        
        // Обновляем счетчики уведомлений
        updateNotificationCounters();
    }
}

// Обновить счетчики уведомлений
function updateNotificationCounters() {
    const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
    const totalUnread = chats.reduce((sum, chat) => sum + (chat.unread || 0), 0);
    
    // Можно добавить отображение счетчика в заголовке
    if (totalUnread > 0) {
        document.title = `(${totalUnread}) FNX Chat`;
    } else {
        document.title = 'FNX Chat';
    }
}

// Загрузка данных чата
function loadChatData() {
    loadChats();
    loadContacts();
    loadGroups();
    loadChannels();
    loadDefaultMessages();
    updateActiveUsers();
}

// Обновить активных пользователей
function updateActiveUsers() {
    const onlineUsers = userDB.getOnlineUsers();
    activeUsers = new Set(onlineUsers.map(u => u.id));
    
    // Обновляем статусы в интерфейсе
    document.querySelectorAll('.contact-item').forEach(item => {
        const username = item.querySelector('.contact-name')?.textContent;
        if (username) {
            const user = userDB.findByUsername(username);
            if (user) {
                const avatar = item.querySelector('.contact-avatar');
                if (avatar) {
                    avatar.className = `contact-avatar ${user.isOnline ? 'online' : 'offline'}`;
                }
                const status = item.querySelector('.contact-status');
                if (status) {
                    status.textContent = user.isOnline ? 'онлайн' : 'офлайн';
                }
            }
        }
    });
}

// Загрузка чатов
function loadChats() {
    let savedChats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
    const currentUser = userDB.getCurrentUser();
    
    if (savedChats.length === 0 && currentUser) {
        savedChats = [
            {
                id: 'chat_support',
                name: 'Поддержка FNX',
                avatar: 'F',
                type: 'support',
                lastMessage: '👋 Добро пожаловать в FNX Chat!',
                lastTime: getCurrentTime(),
                unread: 1,
                participants: ['support'],
                isGroup: false,
                isChannel: false,
                createdAt: new Date().toISOString(),
                settings: { notifications: true, pinned: true }
            },
            {
                id: 'chat_news',
                name: 'Новости проекта',
                avatar: 'N',
                type: 'news',
                lastMessage: 'Вышло обновление системы чата',
                lastTime: '12:30',
                unread: 2,
                participants: ['news_bot'],
                isGroup: false,
                isChannel: true,
                createdAt: new Date().toISOString(),
                settings: { notifications: true, pinned: false }
            }
        ];
        
        localStorage.setItem('fnx_chats', JSON.stringify(savedChats));
    }
    
    renderChats(savedChats);
}

// Отображение чатов
function renderChats(chats) {
    const chatsList = document.getElementById('chatsList');
    if (!chatsList) return;
    
    // Сохраняем оригинальный контент
    if (!chatsList.dataset.originalContent) {
        chatsList.dataset.originalContent = chatsList.innerHTML;
    }
    
    chatsList.innerHTML = '';
    
    // Сначала закрепленные чаты
    const pinnedChats = chats.filter(chat => chat.settings?.pinned);
    const regularChats = chats.filter(chat => !chat.settings?.pinned);
    
    if (pinnedChats.length > 0) {
        const pinnedHeader = document.createElement('div');
        pinnedHeader.className = 'section-header';
        pinnedHeader.innerHTML = '<h4 style="color: var(--text-secondary); font-size: 12px;"><i class="fas fa-thumbtack"></i> Закрепленные</h4>';
        chatsList.appendChild(pinnedHeader);
        
        pinnedChats.forEach(chat => {
            createChatItem(chat, chatsList, true);
        });
        
        const regularHeader = document.createElement('div');
        regularHeader.className = 'section-header';
        regularHeader.innerHTML = '<h4 style="color: var(--text-secondary); font-size: 12px;"><i class="fas fa-comments"></i> Все чаты</h4>';
        chatsList.appendChild(regularHeader);
    }
    
    regularChats.forEach(chat => {
        createChatItem(chat, chatsList, false);
    });
}

function createChatItem(chat, container, isPinned) {
    const chatItem = document.createElement('div');
    chatItem.className = 'chat-item';
    if (isPinned) chatItem.classList.add('pinned');
    chatItem.dataset.chatId = chat.id;
    chatItem.innerHTML = `
        <div class="chat-avatar">${chat.avatar}</div>
        <div class="chat-info">
            <div class="chat-name">
                ${chat.name}
                ${isPinned ? '<i class="fas fa-thumbtack" style="color: var(--primary); font-size: 10px; margin-left: 5px;"></i>' : ''}
            </div>
            <div class="chat-last-message">${chat.lastMessage}</div>
        </div>
        <div class="chat-meta">
            <div class="chat-time">${formatTime(chat.lastTime)}</div>
            ${chat.unread > 0 ? `<div class="unread-count">${chat.unread}</div>` : ''}
        </div>
    `;
    
    chatItem.addEventListener('click', () => selectChat(chat.id, chat));
    container.appendChild(chatItem);
}

// Фильтрация чатов
function filterChats(searchTerm) {
    const chatItems = document.querySelectorAll('.chat-item');
    
    chatItems.forEach(item => {
        const chatName = item.querySelector('.chat-name').textContent.toLowerCase();
        const lastMessage = item.querySelector('.chat-last-message').textContent.toLowerCase();
        
        if (chatName.includes(searchTerm) || lastMessage.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Загрузка контактов
function loadContacts() {
    const currentUser = userDB.getCurrentUser();
    if (!currentUser) return;
    
    const contacts = userDB.getContacts(currentUser.id);
    renderContacts(contacts);
}

// Отображение контактов
function renderContacts(contactsList) {
    const container = document.getElementById('contactsList');
    if (!container) return;
    
    // Сохраняем оригинальный контент
    if (!container.dataset.originalContent) {
        container.dataset.originalContent = container.innerHTML;
    }
    
    container.innerHTML = '';
    
    if (contactsList.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                <i class="fas fa-users" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Нет контактов</p>
                <button onclick="addContact()" 
                        style="margin-top: 15px; padding: 10px 20px; background: var(--primary); 
                               color: white; border: none; border-radius: 8px; cursor: pointer;">
                    Добавить контакт
                </button>
            </div>
        `;
        return;
    }
    
    // Группируем по первой букве
    const groupedContacts = {};
    contactsList.forEach(contact => {
        const firstLetter = contact.username.charAt(0).toUpperCase();
        if (!groupedContacts[firstLetter]) {
            groupedContacts[firstLetter] = [];
        }
        groupedContacts[firstLetter].push(contact);
    });
    
    // Сортируем буквы
    const sortedLetters = Object.keys(groupedContacts).sort();
    
    sortedLetters.forEach(letter => {
        const letterHeader = document.createElement('div');
        letterHeader.className = 'contact-letter';
        letterHeader.style.cssText = `
            padding: 10px 15px; color: var(--text-secondary); font-size: 12px;
            font-weight: 600; background: rgba(255,255,255,0.03);
            border-bottom: 1px solid var(--border);
        `;
        letterHeader.textContent = letter;
        container.appendChild(letterHeader);
        
        groupedContacts[letter].forEach(contact => {
            const contactItem = document.createElement('div');
            contactItem.className = 'contact-item';
            contactItem.innerHTML = `
                <div class="contact-avatar ${contact.isOnline ? 'online' : 'offline'}">${contact.avatar}</div>
                <div class="contact-info">
                    <div class="contact-name">${contact.username}</div>
                    <div class="contact-status">${contact.isOnline ? 'онлайн' : 'офлайн'}</div>
                </div>
            `;
            
            contactItem.addEventListener('click', () => startChatWithContact(contact.id, contact.username, contact.avatar));
            container.appendChild(contactItem);
        });
    });
}

// Загрузка групп
function loadGroups() {
    const groupsList = document.getElementById('groupsList');
    if (!groupsList) return;
    
    let savedGroups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
    const currentUser = userDB.getCurrentUser();
    
    groups = currentUser ? savedGroups.filter(group => group.members.includes(currentUser.id)) : [];
    renderGroups(groups);
}

// Отображение групп
function renderGroups(groupsList) {
    const container = document.getElementById('groupsList');
    if (!container) return;
    
    // Сохраняем оригинальный контент
    if (!container.dataset.originalContent) {
        container.dataset.originalContent = container.innerHTML;
    }
    
    container.innerHTML = '';
    
    if (groupsList.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                <i class="fas fa-user-friends" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Нет групп</p>
                <button onclick="createNewGroup()" 
                        style="margin-top: 15px; padding: 10px 20px; background: var(--primary); 
                               color: white; border: none; border-radius: 8px; cursor: pointer;">
                    Создать группу
                </button>
            </div>
        `;
        return;
    }
    
    groupsList.forEach(group => {
        const groupItem = document.createElement('div');
        groupItem.className = 'group-item';
        groupItem.innerHTML = `
            <div class="group-avatar">${group.avatar}</div>
            <div class="group-info">
                <div class="group-name">${group.name}</div>
                <div class="group-members">${group.members.length} участников</div>
            </div>
        `;
        
        groupItem.addEventListener('click', () => selectGroup(group.id));
        container.appendChild(groupItem);
    });
}

// Загрузка каналов
function loadChannels() {
    const channelsList = document.getElementById('channelsList');
    if (!channelsList) return;
    
    let savedChannels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
    const currentUser = userDB.getCurrentUser();
    
    channels = currentUser ? savedChannels.filter(channel => channel.subscribers.includes(currentUser.id)) : [];
    renderChannels(channels);
}

// Отображение каналов
function renderChannels(channelsList) {
    const container = document.getElementById('channelsList');
    if (!container) return;
    
    // Сохраняем оригинальный контент
    if (!container.dataset.originalContent) {
        container.dataset.originalContent = container.innerHTML;
    }
    
    container.innerHTML = '';
    
    if (channelsList.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                <i class="fas fa-broadcast-tower" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Нет каналов</p>
                <button onclick="createNewChannel()" 
                        style="margin-top: 15px; padding: 10px 20px; background: var(--primary); 
                               color: white; border: none; border-radius: 8px; cursor: pointer;">
                    Создать канал
                </button>
            </div>
        `;
        return;
    }
    
    channelsList.forEach(channel => {
        const channelItem = document.createElement('div');
        channelItem.className = 'channel-item';
        channelItem.innerHTML = `
            <div class="channel-avatar">${channel.avatar}</div>
            <div class="channel-info">
                <div class="channel-name">${channel.name}</div>
                <div class="channel-subscribers">${channel.subscribers.length} подписчиков</div>
            </div>
        `;
        
        channelItem.addEventListener('click', () => selectChannel(channel.id));
        container.appendChild(channelItem);
    });
}

// Загрузка дефолтных сообщений
function loadDefaultMessages() {
    const savedMessages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
    
    if (savedMessages.length === 0) {
        messages = [
            {
                id: 'msg_welcome_1',
                chatId: 'chat_support',
                sender: 'support',
                text: '👋 Добро пожаловать в FNX Chat!',
                time: new Date().toISOString(),
                type: 'text',
                read: false,
                edited: false,
                deleted: false
            },
            {
                id: 'msg_welcome_2',
                chatId: 'chat_support',
                sender: 'support',
                text: 'Здесь вы можете задать любые вопросы о работе мессенджера. Наша команда поддержки всегда готова помочь!',
                time: new Date(Date.now() - 300000).toISOString(),
                type: 'text',
                read: false,
                edited: false,
                deleted: false
            },
            {
                id: 'msg_welcome_3',
                chatId: 'chat_support',
                sender: 'support',
                text: '🎯 **Доступные функции:**\n• Голосовые и видео звонки\n• Обмен файлами\n• Группы и каналы\n• Синхронизация между устройствами\n• Интеграция с Telegram и WhatsApp',
                time: new Date(Date.now() - 600000).toISOString(),
                type: 'text',
                read: false,
                edited: false,
                deleted: false
            }
        ];
        
        localStorage.setItem('fnx_messages', JSON.stringify(messages));
    } else {
        messages = savedMessages;
    }
}

// ================== ОСНОВНЫЕ ФУНКЦИИ ЧАТА ==================

// Выбор чата
function selectChat(chatId, chatData = null) {
    const placeholder = document.getElementById('chatPlaceholder');
    const activeChat = document.getElementById('activeChat');
    
    if (placeholder) placeholder.style.display = 'none';
    if (activeChat) activeChat.style.display = 'flex';
    
    currentChat = chatData || findChatById(chatId);
    
    if (!currentChat) {
        showNotification('Ошибка', 'Чат не найден');
        return;
    }
    
    updateChatHeader(currentChat);
    loadChatMessages(chatId);
    updateActiveChatItem(chatId);
    resetUnreadCount(chatId);
    setupChatActions();
    
    // Обновляем историю просмотров
    updateChatHistory(chatId);
}

// Обновить историю просмотров
function updateChatHistory(chatId) {
    let history = JSON.parse(localStorage.getItem('fnx_chat_history') || '[]');
    history = history.filter(id => id !== chatId);
    history.unshift(chatId);
    history = history.slice(0, 10); // Сохраняем только 10 последних
    localStorage.setItem('fnx_chat_history', JSON.stringify(history));
}

// Найти чат по ID
function findChatById(chatId) {
    const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
    return chats.find(chat => chat.id === chatId);
}

// Обновить заголовок чата
function updateChatHeader(chat) {
    const chatTitle = document.getElementById('currentChatName');
    const chatAvatar = document.getElementById('currentChatAvatar');
    const chatStatus = document.getElementById('currentChatStatus');
    
    if (chatTitle) chatTitle.textContent = chat.name;
    if (chatAvatar) chatAvatar.textContent = chat.avatar;
    if (chatStatus) {
        if (chat.type === 'group') {
            const group = groups.find(g => g.id === chat.id);
            chatStatus.innerHTML = `<i class="fas fa-user-friends"></i> ${group ? group.members.length : 0} участников`;
        } else if (chat.type === 'channel') {
            const channel = channels.find(c => c.id === chat.id);
            chatStatus.innerHTML = `<i class="fas fa-broadcast-tower"></i> Канал • ${channel ? channel.subscribers.length : 0} подписчиков`;
        } else {
            chatStatus.innerHTML = `<i class="fas fa-circle" style="color: #00ff00;"></i> Онлайн`;
        }
    }
}

// Настроить действия чата
function setupChatActions() {
    if (!currentChat) return;
    
    const actionsContainer = document.querySelector('.chat-actions');
    if (!actionsContainer) return;
    
    // Очищаем старые кнопки
    actionsContainer.innerHTML = '';
    
    // Базовые кнопки
    const baseButtons = [
        { icon: 'fa-phone', onClick: 'startVoiceCall()', title: 'Голосовой вызов' },
        { icon: 'fa-video', onClick: 'startVideoCall()', title: 'Видео вызов' },
        { icon: 'fa-info-circle', onClick: 'showChatInfo()', title: 'Информация о чате' }
    ];
    
    // Кнопки в зависимости от типа чата
    if (currentChat.type === 'group') {
        baseButtons.push(
            { icon: 'fa-user-plus', onClick: 'inviteToGroup()', title: 'Добавить участника' },
            { icon: 'fa-cog', onClick: 'showGroupSettings()', title: 'Настройки группы' }
        );
    } else if (currentChat.type === 'channel') {
        baseButtons.push(
            { icon: 'fa-share-alt', onClick: 'shareChannel()', title: 'Поделиться каналом' },
            { icon: 'fa-cog', onClick: 'showChannelSettings()', title: 'Настройки канала' }
        );
    }
    
    // Добавляем кнопку меню
    baseButtons.push({ icon: 'fa-ellipsis-v', onClick: 'showChatMenu()', title: 'Меню чата' });
    
    // Создаем кнопки
    baseButtons.forEach(btn => {
        const button = document.createElement('button');
        button.className = 'chat-action-btn';
        button.innerHTML = `<i class="fas ${btn.icon}"></i>`;
        button.title = btn.title;
        button.onclick = new Function(btn.onClick);
        actionsContainer.appendChild(button);
    });
}

// Загрузить сообщения чата
function loadChatMessages(chatId) {
    const container = document.getElementById('messagesContainer');
    if (!container) return;
    
    const chatMessages = userDB.getMessages(chatId, 100);
    
    if (chatMessages.length === 0 && currentChat && currentChat.type === 'support') {
        // Добавляем приветственные сообщения
        const welcomeMessages = [
            {
                id: 'msg_welcome',
                chatId: chatId,
                sender: 'support',
                text: '👋 Здравствуйте! Я виртуальный помощник FNX. Чем могу помочь?',
                time: new Date().toISOString(),
                type: 'text',
                read: false
            }
        ];
        
        welcomeMessages.forEach(msg => userDB.saveMessage(chatId, msg.sender, msg.text));
        renderMessages(welcomeMessages, container);
    } else {
        renderMessages(chatMessages, container);
    }
    
    // Прокручиваем вниз
    setTimeout(() => {
        container.scrollTop = container.scrollHeight;
    }, 100);
    
    // Помечаем сообщения как прочитанные
    markMessagesAsRead(chatId);
}

// Отобразить сообщения
function renderMessages(messagesList, container) {
    if (!container) return;
    
    container.innerHTML = '';
    
    // Группируем сообщения по датам
    const messagesByDate = {};
    messagesList.forEach(msg => {
        const date = new Date(msg.time).toDateString();
        if (!messagesByDate[date]) {
            messagesByDate[date] = [];
        }
        messagesByDate[date].push(msg);
    });
    
    // Отображаем сообщения по группам
    Object.entries(messagesByDate).forEach(([dateString, dateMessages]) => {
        const date = new Date(dateString);
        
        const dateDiv = document.createElement('div');
        dateDiv.className = 'message-date';
        dateDiv.textContent = formatDate(date);
        container.appendChild(dateDiv);
        
        dateMessages.forEach(msg => {
            const messageDiv = createMessageElement(msg);
            container.appendChild(messageDiv);
        });
    });
    
    // Добавляем индикатор набора текста
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typingIndicator';
    typingDiv.style.cssText = `
        display: none; padding: 10px 15px; color: var(--text-secondary);
        font-size: 12px; font-style: italic; margin: 5px 0;
    `;
    container.appendChild(typingDiv);
}

// Создать элемент сообщения
function createMessageElement(msg) {
    const messageDiv = document.createElement('div');
    const isCurrentUser = msg.sender === (userDB.getCurrentUser()?.id);
    messageDiv.className = `message ${isCurrentUser ? 'sent' : 'received'}`;
    messageDiv.dataset.messageId = msg.id;
    
    // Определяем отправителя
    let senderName = 'Вы';
    let senderAvatar = userDB.getCurrentUser()?.avatar || 'U';
    
    if (!isCurrentUser) {
        const sender = userDB.findById(msg.sender);
        if (sender) {
            senderName = sender.username;
            senderAvatar = sender.avatar;
        } else if (msg.sender === 'support') {
            senderName = 'Поддержка FNX';
            senderAvatar = 'F';
        } else if (msg.sender === 'system') {
            senderName = 'Система';
            senderAvatar = '⚙️';
        }
    }
    
    messageDiv.innerHTML = `
        ${!isCurrentUser ? `
            <div class="message-sender-avatar" style="width: 30px; height: 30px; border-radius: 50%;
                   background: linear-gradient(45deg, var(--primary), #ff3300); display: flex;
                   align-items: center; justify-content: center; font-weight: 700; color: white;
                   margin-right: 10px; font-size: 14px;">
                ${senderAvatar}
            </div>
        ` : ''}
        <div style="flex: 1;">
            ${!isCurrentUser ? `
                <div class="message-sender" style="font-size: 12px; color: var(--text-secondary); 
                     margin-bottom: 3px; font-weight: 600;">
                    ${senderName}
                </div>
            ` : ''}
            <div class="message-content">${formatMessageText(msg.text)}</div>
            <div class="message-time">
                ${formatTime(msg.time)}
                ${msg.edited ? ' (ред.)' : ''}
                ${isCurrentUser ? ` • ${msg.read ? '✓✓' : '✓'}` : ''}
            </div>
        </div>
        ${isCurrentUser ? `
            <div class="message-actions" style="margin-left: 10px; opacity: 0; transition: opacity 0.3s;">
                <button onclick="editMessage('${msg.id}')" class="message-action-btn" title="Редактировать">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteMessage('${msg.id}')" class="message-action-btn" title="Удалить">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        ` : ''}
    `;
    
    // Показываем кнопки действий при наведении
    if (isCurrentUser) {
        messageDiv.addEventListener('mouseenter', function() {
            this.querySelector('.message-actions').style.opacity = '1';
        });
        messageDiv.addEventListener('mouseleave', function() {
            this.querySelector('.message-actions').style.opacity = '0';
        });
    }
    
    // Добавляем контекстное меню
    messageDiv.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        showMessageContextMenu(e, msg);
    });
    
    return messageDiv;
}

// Форматировать текст сообщения
function formatMessageText(text) {
    // Простой Markdown
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
    text = text.replace(/`(.*?)`/g, '<code>$1</code>');
    text = text.replace(/\n/g, '<br>');
    
    // Emoji
    const emojiMap = {
        ':)': '😊', ':(': '😔', ':D': '😃', ';)': '😉',
        ':P': '😛', ':O': '😮', ':*': '😘', '<3': '❤️',
        ':/': '😕', ':|': '😐', ':3': '😺'
    };
    
    Object.entries(emojiMap).forEach(([code, emoji]) => {
        text = text.replace(new RegExp(code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), emoji);
    });
    
    return text;
}

// Форматировать дату
function formatDate(date) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Сегодня';
    } else if (date.toDateString() === yesterday.toDateString()) {
        return 'Вчера';
    } else {
        return date.toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        });
    }
}

// Форматировать время
function formatTime(timeString) {
    const time = new Date(timeString);
    return time.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

// Обновить активный элемент в списке
function updateActiveChatItem(chatId) {
    document.querySelectorAll('.chat-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.chatId === chatId) {
            item.classList.add('active');
        }
    });
}

// Сбросить счетчик непрочитанных
function resetUnreadCount(chatId) {
    const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
    const chatIndex = chats.findIndex(chat => chat.id === chatId);
    
    if (chatIndex !== -1 && chats[chatIndex].unread > 0) {
        chats[chatIndex].unread = 0;
        localStorage.setItem('fnx_chats', JSON.stringify(chats));
        renderChats(chats);
        updateNotificationCounters();
    }
}

// Пометить сообщения как прочитанные
function markMessagesAsRead(chatId) {
    const allMessages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
    const currentUserId = userDB.getCurrentUser()?.id;
    
    allMessages.forEach(msg => {
        if (msg.chatId === chatId && msg.sender !== currentUserId && !msg.read) {
            msg.read = true;
        }
    });
    
    localStorage.setItem('fnx_messages', JSON.stringify(allMessages));
}

// Начать чат с контактом
function startChatWithContact(contactId, contactName, contactAvatar) {
    const currentUser = userDB.getCurrentUser();
    if (!currentUser) {
        showNotification('Ошибка', 'Войдите в систему');
        return;
    }
    
    const chat = userDB.getOrCreateChat(currentUser.id, contactId);
    
    if (chat) {
        selectChat(chat.id, chat);
        showNotification('Чат создан', `Начат чат с ${contactName}`);
    }
}

// Выбор группы
function selectGroup(groupId) {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;
    
    const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
    const existingChat = chats.find(chat => chat.id === groupId);
    
    if (existingChat) {
        selectChat(existingChat.id, existingChat);
    } else {
        const newChat = {
            id: groupId,
            name: group.name,
            avatar: group.avatar,
            type: 'group',
            lastMessage: group.messages && group.messages.length > 0 
                ? group.messages[group.messages.length - 1].text 
                : 'Нет сообщений',
            lastTime: group.messages && group.messages.length > 0 
                ? group.messages[group.messages.length - 1].time 
                : group.createdAt,
            unread: 0,
            participants: group.members,
            isGroup: true,
            isChannel: false,
            createdAt: group.createdAt
        };
        
        chats.push(newChat);
        localStorage.setItem('fnx_chats', JSON.stringify(chats));
        
        selectChat(newChat.id, newChat);
    }
}

// Выбор канала
function selectChannel(channelId) {
    const channel = channels.find(c => c.id === channelId);
    if (!channel) return;
    
    const newChat = {
        id: channelId,
        name: channel.name,
        avatar: channel.avatar,
        type: 'channel',
        lastMessage: channel.messages && channel.messages.length > 0 
            ? channel.messages[channel.messages.length - 1].text 
            : 'Подпишитесь на канал',
        lastTime: channel.messages && channel.messages.length > 0 
            ? channel.messages[channel.messages.length - 1].time 
            : channel.createdAt,
        unread: 0,
        participants: channel.subscribers,
        isGroup: false,
        isChannel: true,
        createdAt: channel.createdAt
    };
    
    selectChat(newChat.id, newChat);
    showNotification('Канал', `Вы просматриваете ${channel.name}`);
}

// ================== СООБЩЕНИЯ ==================

// Отправка сообщения
function sendMessage() {
    const input = document.getElementById('messageInput');
    if (!input) return;
    
    const text = input.value.trim();
    if (!text || !currentChat) return;
    
    const currentUser = userDB.getCurrentUser();
    if (!currentUser) {
        showNotification('Ошибка', 'Войдите в систему');
        return;
    }
    
    const message = userDB.saveMessage(currentChat.id, currentUser.id, text, 'text');
    
    // Обновляем последнее сообщение в чате
    updateChatLastMessage(currentChat.id, text, message.time);
    
    // Загружаем сообщения чата
    loadChatMessages(currentChat.id);
    
    input.value = '';
    input.focus();
    
    // Авто-ответ для поддержки
    if (currentChat.type === 'support') {
        setTimeout(() => sendAutoReply(), 1000);
    }
    
    // Обновляем статистику пользователя
    updateUserMessageStats();
}

// Обновить статистику сообщений пользователя
function updateUserMessageStats() {
    const currentUser = userDB.getCurrentUser();
    if (!currentUser) return;
    
    const stats = currentUser.stats || { messages: 0 };
    stats.messages = (stats.messages || 0) + 1;
    userDB.updateUser(currentUser.id, { stats: stats });
}

// Авто-ответ от поддержки
function sendAutoReply() {
    if (!currentChat || currentChat.type !== 'support') return;
    
    const replies = [
        'Спасибо за ваше сообщение! Наш специалист скоро свяжется с вами.',
        'Мы получили ваш запрос. Обычно мы отвечаем в течение 15 минут.',
        'Пока вы ждете ответа, можете ознакомиться с нашим FAQ в настройках профиля.',
        'Хороший вопрос! Дайте мне пару минут, чтобы подготовить подробный ответ.',
        'Спасибо за обращение! Проверьте, пожалуйста, настройки уведомлений в профиле.'
    ];
    
    const randomReply = replies[Math.floor(Math.random() * replies.length)];
    
    userDB.saveMessage(currentChat.id, 'support', randomReply, 'text');
    updateChatLastMessage(currentChat.id, randomReply, new Date().toISOString());
    loadChatMessages(currentChat.id);
}

// Обновить последнее сообщение в чате
function updateChatLastMessage(chatId, messageText, messageTime) {
    const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
    const chatIndex = chats.findIndex(chat => chat.id === chatId);
    
    if (chatIndex !== -1) {
        chats[chatIndex].lastMessage = messageText.length > 30 
            ? messageText.substring(0, 30) + '...' 
            : messageText;
        chats[chatIndex].lastTime = messageTime;
        
        if (currentChat && currentChat.id !== chatId) {
            chats[chatIndex].unread = (chats[chatIndex].unread || 0) + 1;
        }
        
        localStorage.setItem('fnx_chats', JSON.stringify(chats));
        renderChats(chats);
        updateNotificationCounters();
    }
}

// Редактировать сообщение
function editMessage(messageId) {
    const messages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
    const message = messages.find(msg => msg.id === messageId);
    
    if (!message) return;
    
    const newText = prompt('Редактировать сообщение:', message.text);
    if (newText !== null && newText.trim() !== '' && newText !== message.text) {
        userDB.editMessage(messageId, newText);
        loadChatMessages(currentChat.id);
        showNotification('Сообщение', 'Сообщение отредактировано');
    }
}

// Удалить сообщение
function deleteMessage(messageId) {
    if (confirm('Удалить это сообщение?')) {
        userDB.deleteMessage(messageId);
        loadChatMessages(currentChat.id);
        showNotification('Сообщение', 'Сообщение удалено');
    }
}

// Показать контекстное меню сообщения
function showMessageContextMenu(event, message) {
    const currentUser = userDB.getCurrentUser();
    const isOwnMessage = message.sender === currentUser?.id;
    
    const menu = document.createElement('div');
    menu.style.cssText = `
        position: fixed; top: ${event.clientY}px; left: ${event.clientX}px;
        background: var(--bg-card); border: 1px solid var(--border);
        border-radius: 8px; padding: 5px 0; min-width: 150px;
        z-index: 1000; box-shadow: 0 5px 20px rgba(0,0,0,0.3);
    `;
    
    const options = [];
    
    if (isOwnMessage) {
        options.push(
            { text: 'Редактировать', icon: 'fa-edit', action: () => editMessage(message.id) },
            { text: 'Удалить', icon: 'fa-trash', action: () => deleteMessage(message.id) }
        );
    }
    
    options.push(
        { text: 'Копировать текст', icon: 'fa-copy', action: () => copyToClipboard(message.text) },
        { text: 'Ответить', icon: 'fa-reply', action: () => replyToMessage(message) },
        { text: 'Переслать', icon: 'fa-share', action: () => forwardMessage(message) }
    );
    
    options.forEach(option => {
        const item = document.createElement('div');
        item.style.cssText = `
            padding: 8px 15px; cursor: pointer; display: flex; align-items: center;
            gap: 10px; color: var(--text-primary); font-size: 14px;
            transition: background 0.3s;
        `;
        item.innerHTML = `<i class="fas ${option.icon}"></i> ${option.text}`;
        item.onclick = () => {
            option.action();
            document.body.removeChild(menu);
        };
        item.onmouseenter = () => item.style.background = 'rgba(255,255,255,0.05)';
        item.onmouseleave = () => item.style.background = 'transparent';
        menu.appendChild(item);
    });
    
    document.body.appendChild(menu);
    
    // Закрыть меню при клике вне его
    setTimeout(() => {
        const closeMenu = (e) => {
            if (!menu.contains(e.target)) {
                document.body.removeChild(menu);
                document.removeEventListener('click', closeMenu);
            }
        };
        document.addEventListener('click', closeMenu);
    });
}

// Копировать в буфер обмена
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Копирование', 'Текст скопирован в буфер обмена');
    });
}

// Ответить на сообщение
function replyToMessage(message) {
    const input = document.getElementById('messageInput');
    if (input) {
        const sender = userDB.findById(message.sender);
        input.value = `> ${sender?.username || 'Пользователь'}: ${message.text}\n\n`;
        input.focus();
    }
}

// Переслать сообщение
function forwardMessage(message) {
    showNotification('Пересылка', 'Выберите чат для пересылки (функция в разработке)');
}

// ================== ГРУППЫ ==================

// Создать новую группу
function createNewGroup() {
    const currentUser = userDB.getCurrentUser();
    if (!currentUser) {
        showNotification('Ошибка', 'Войдите в систему');
        return;
    }
    
    const groupName = prompt('Введите название группы:');
    if (!groupName || groupName.trim() === '') {
        return;
    }
    
    const groupDescription = prompt('Введите описание группы (необязательно):') || '';
    
    const newGroup = userDB.createGroup(
        groupName.trim(),
        groupDescription,
        currentUser.id,
        true
    );
    
    if (newGroup) {
        showNotification('Группа создана', `Группа "${groupName}" успешно создана`);
        loadGroups();
        selectGroup(newGroup.id);
    }
}

// Пригласить в группу
function inviteToGroup() {
    if (!currentChat || currentChat.type !== 'group') return;
    
    const username = prompt('Введите имя пользователя для приглашения:');
    if (!username) return;
    
    const user = userDB.findByUsername(username);
    if (!user) {
        showNotification('Ошибка', 'Пользователь не найден');
        return;
    }
    
    const group = groups.find(g => g.id === currentChat.id);
    if (group && group.members.includes(user.id)) {
        showNotification('Ошибка', 'Пользователь уже в группе');
        return;
    }
    
    if (userDB.joinGroup(currentChat.id, user.id)) {
        showNotification('Успех', `${user.username} приглашен в группу`);
        loadGroups();
        
        // Отправляем системное сообщение
        userDB.saveMessage(
            currentChat.id,
            'system',
            `Пользователь ${user.username} присоединился к группе`,
            'system'
        );
        loadChatMessages(currentChat.id);
    }
}

// Показать настройки группы
function showGroupSettings() {
    if (!currentChat || currentChat.type !== 'group') return;
    
    const group = groups.find(g => g.id === currentChat.id);
    if (!group) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.9); z-index: 10000;
        display: flex; align-items: center; justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="background: var(--bg-card); border-radius: 20px; width: 90%; max-width: 500px;
                   border: 1px solid var(--border); max-height: 80vh; overflow: hidden;">
            <div style="padding: 20px; border-bottom: 1px solid var(--border); 
                       display: flex; justify-content: space-between; align-items: center;">
                <h3 style="color: var(--primary);">
                    <i class="fas fa-cog"></i> Настройки группы
                </h3>
                <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                        style="background: none; border: none; color: var(--text-primary); 
                               font-size: 24px; cursor: pointer;">
                    ×
                </button>
            </div>
            
            <div style="padding: 20px; max-height: 60vh; overflow-y: auto;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <div style="width: 80px; height: 80px; border-radius: 50%; 
                               background: linear-gradient(45deg, var(--primary), #ff3300);
                               display: inline-flex; align-items: center; justify-content: center;
                               font-size: 30px; font-weight: 700; color: white; margin-bottom: 15px;">
                        ${group.avatar}
                    </div>
                    <h3>${group.name}</h3>
                    <p style="color: var(--text-secondary);">${group.description || 'Нет описания'}</p>
                </div>
                
                <div style="margin-bottom: 25px;">
                    <h4 style="margin-bottom: 15px; color: var(--text-secondary);">
                        <i class="fas fa-users"></i> Участники (${group.members.length})
                    </h4>
                    <div id="groupMembersList" style="max-height: 200px; overflow-y: auto;">
                        <!-- Список участников будет здесь -->
                    </div>
                </div>
                
                <div style="margin-bottom: 25px;">
                    <h4 style="margin-bottom: 15px; color: var(--text-secondary);">
                        <i class="fas fa-sliders-h"></i> Настройки
                    </h4>
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        <label style="display: flex; align-items: center; gap: 10px;">
                            <input type="checkbox" ${group.settings.allowInvites ? 'checked' : ''} 
                                   onchange="updateGroupSetting('allowInvites', this.checked)">
                            <span>Разрешать приглашения</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px;">
                            <input type="checkbox" ${group.settings.allowMessages ? 'checked' : ''} 
                                   onchange="updateGroupSetting('allowMessages', this.checked)">
                            <span>Разрешать сообщения</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px;">
                            <input type="checkbox" ${group.settings.adminOnlyMessages ? 'checked' : ''} 
                                   onchange="updateGroupSetting('adminOnlyMessages', this.checked)">
                            <span>Только админы могут писать</span>
                        </label>
                    </div>
                </div>
                
                ${group.creator === userDB.getCurrentUser()?.id || 
                  (group.admins && group.admins.includes(userDB.getCurrentUser()?.id)) ? `
                    <div style="border-top: 1px solid var(--border); padding-top: 20px;">
                        <h4 style="margin-bottom: 15px; color: var(--text-secondary);">
                            <i class="fas fa-user-shield"></i> Управление
                        </h4>
                        <button onclick="showGroupAdminPanel()" 
                                style="width: 100%; padding: 12px; background: rgba(255,0,60,0.1);
                                       border: 1px solid var(--primary); color: var(--primary);
                                       border-radius: 8px; cursor: pointer; margin-bottom: 10px;">
                            <i class="fas fa-user-cog"></i> Панель администрирования
                        </button>
                        <button onclick="deleteGroup('${group.id}')" 
                                style="width: 100%; padding: 12px; background: rgba(255,0,0,0.1);
                                       border: 1px solid #ff003c; color: #ff003c;
                                       border-radius: 8px; cursor: pointer;">
                            <i class="fas fa-trash"></i> Удалить группу
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Загружаем список участников
    const membersList = document.getElementById('groupMembersList');
    group.members.forEach(memberId => {
        const member = userDB.findById(memberId);
        if (member) {
            const memberItem = document.createElement('div');
            memberItem.style.cssText = `
                display: flex; align-items: center; padding: 10px;
                border-radius: 8px; margin-bottom: 5px; background: rgba(255,255,255,0.03);
            `;
            memberItem.innerHTML = `
                <div style="width: 40px; height: 40px; border-radius: 50%; 
                           background: linear-gradient(45deg, var(--primary), #ff3300);
                           display: flex; align-items: center; justify-content: center;
                           font-weight: 700; color: white; margin-right: 10px;">
                    ${member.avatar}
                </div>
                <div style="flex: 1;">
                    <div style="font-weight: 600; font-size: 14px;">
                        ${member.username}
                        ${group.creator === memberId ? 
                            '<span style="color: var(--primary); margin-left: 5px; font-size: 12px;">(создатель)</span>' : ''}
                        ${group.admins && group.admins.includes(memberId) ? 
                            '<span style="color: var(--primary); margin-left: 5px; font-size: 12px;"><i class="fas fa-crown"></i></span>' : ''}
                    </div>
                    <div style="font-size: 12px; color: var(--text-secondary);">
                        ${member.isOnline ? 'онлайн' : 'офлайн'}
                    </div>
                </div>
                ${(group.creator === userDB.getCurrentUser()?.id || 
                   (group.admins && group.admins.includes(userDB.getCurrentUser()?.id))) && 
                   memberId !== userDB.getCurrentUser()?.id ? `
                    <button onclick="manageGroupMember('${memberId}')" 
                            style="background: none; border: 1px solid var(--border); 
                                   color: var(--text-primary); padding: 5px 10px; 
                                   border-radius: 5px; cursor: pointer; font-size: 12px;">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                ` : ''}
            `;
            membersList.appendChild(memberItem);
        }
    });
}

// Обновить настройку группы
function updateGroupSetting(setting, value) {
    if (!currentChat || currentChat.type !== 'group') return;
    
    const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
    const groupIndex = groups.findIndex(g => g.id === currentChat.id);
    
    if (groupIndex !== -1) {
        groups[groupIndex].settings[setting] = value;
        localStorage.setItem('fnx_groups', JSON.stringify(groups));
        showNotification('Настройки', 'Настройки группы обновлены');
    }
}

// Управление участником группы
function manageGroupMember(memberId) {
    const group = groups.find(g => g.id === currentChat.id);
    const member = userDB.findById(memberId);
    
    if (!group || !member) return;
    
    const options = [
        { text: 'Назначить админом', action: () => makeGroupAdmin(memberId) },
        { text: 'Снять админа', action: () => removeGroupAdmin(memberId), 
          show: group.admins && group.admins.includes(memberId) },
        { text: 'Исключить из группы', action: () => removeFromGroup(memberId) }
    ].filter(opt => opt.show !== false);
    
    const menu = document.createElement('div');
    menu.style.cssText = `
        position: fixed; background: var(--bg-card); border: 1px solid var(--border);
        border-radius: 8px; padding: 5px 0; min-width: 200px; z-index: 1000;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
    `;
    
    options.forEach(option => {
        const item = document.createElement('div');
        item.style.cssText = `
            padding: 8px 15px; cursor: pointer; color: var(--text-primary);
            font-size: 14px; transition: background 0.3s;
        `;
        item.textContent = option.text;
        item.onclick = () => {
            option.action();
            document.body.removeChild(menu);
        };
        item.onmouseenter = () => item.style.background = 'rgba(255,255,255,0.05)';
        item.onmouseleave = () => item.style.background = 'transparent';
        menu.appendChild(item);
    });
    
    // Позиционируем меню
    const rect = event.target.getBoundingClientRect();
    menu.style.top = `${rect.bottom}px`;
    menu.style.left = `${rect.left}px`;
    
    document.body.appendChild(menu);
    
    // Закрыть меню при клике вне его
    setTimeout(() => {
        const closeMenu = (e) => {
            if (!menu.contains(e.target)) {
                document.body.removeChild(menu);
                document.removeEventListener('click', closeMenu);
            }
        };
        document.addEventListener('click', closeMenu);
    });
}

// Назначить админом группы
function makeGroupAdmin(memberId) {
    const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
    const groupIndex = groups.findIndex(g => g.id === currentChat.id);
    
    if (groupIndex !== -1) {
        if (!groups[groupIndex].admins) {
            groups[groupIndex].admins = [];
        }
        if (!groups[groupIndex].admins.includes(memberId)) {
            groups[groupIndex].admins.push(memberId);
            localStorage.setItem('fnx_groups', JSON.stringify(groups));
            showNotification('Группа', 'Пользователь назначен админом');
        }
    }
}

// Снять админа группы
function removeGroupAdmin(memberId) {
    const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
    const groupIndex = groups.findIndex(g => g.id === currentChat.id);
    
    if (groupIndex !== -1 && groups[groupIndex].admins) {
        groups[groupIndex].admins = groups[groupIndex].admins.filter(id => id !== memberId);
        localStorage.setItem('fnx_groups', JSON.stringify(groups));
        showNotification('Группа', 'Пользователь снят с админки');
    }
}

// Исключить из группы
function removeFromGroup(memberId) {
    if (confirm('Исключить пользователя из группы?')) {
        userDB.leaveGroup(currentChat.id, memberId);
        showNotification('Группа', 'Пользователь исключен из группы');
        showGroupSettings();
    }
}

// Удалить группу
function deleteGroup(groupId) {
    if (confirm('Вы уверены, что хотите удалить группу? Это действие нельзя отменить.')) {
        userDB.deleteGroup(groupId);
        showNotification('Группа', 'Группа удалена');
        
        // Закрываем модальное окно
        const modal = document.querySelector('.modal');
        if (modal) modal.remove();
        
        // Обновляем интерфейс
        loadGroups();
        loadChats();
        
        // Показываем заглушку чата
        document.getElementById('chatPlaceholder').style.display = 'flex';
        document.getElementById('activeChat').style.display = 'none';
    }
}

// ================== КАНАЛЫ ==================

// Создать канал
function createNewChannel() {
    if (!userDB.isAdmin()) {
        showNotification('Ошибка', 'Только администраторы могут создавать каналы');
        return;
    }
    
    const channelName = prompt('Введите название канала:');
    if (!channelName || channelName.trim() === '') {
        return;
    }
    
    const channelDescription = prompt('Введите описание канала:') || '';
    
    const currentUser = userDB.getCurrentUser();
    const newChannel = userDB.createChannel(
        channelName.trim(),
        channelDescription,
        currentUser.id,
        true
    );
    
    if (newChannel) {
        showNotification('Канал создан', `Канал "${channelName}" успешно создан`);
        loadChannels();
        selectChannel(newChannel.id);
    }
}

// Поделиться каналом
function shareChannel() {
    if (!currentChat || currentChat.type !== 'channel') return;
    
    const channel = channels.find(c => c.id === currentChat.id);
    if (!channel) return;
    
    const shareText = `Присоединяйтесь к каналу "${channel.name}" в FNX Chat!\n${channel.description || ''}`;
    
    if (navigator.share) {
        navigator.share({
            title: channel.name,
            text: shareText,
            url: window.location.href
        });
    } else {
        navigator.clipboard.writeText(shareText).then(() => {
            showNotification('Канал', 'Информация о канале скопирована в буфер обмена');
        });
    }
}

// Показать настройки канала
function showChannelSettings() {
    if (!currentChat || currentChat.type !== 'channel') return;
    
    const channel = channels.find(c => c.id === currentChat.id);
    if (!channel) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.9); z-index: 10000;
        display: flex; align-items: center; justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="background: var(--bg-card); border-radius: 20px; width: 90%; max-width: 500px;
                   border: 1px solid var(--border); max-height: 80vh; overflow: hidden;">
            <div style="padding: 20px; border-bottom: 1px solid var(--border); 
                       display: flex; justify-content: space-between; align-items: center;">
                <h3 style="color: var(--primary);">
                    <i class="fas fa-broadcast-tower"></i> Настройки канала
                </h3>
                <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                        style="background: none; border: none; color: var(--text-primary); 
                               font-size: 24px; cursor: pointer;">
                    ×
                </button>
            </div>
            
            <div style="padding: 20px; max-height: 60vh; overflow-y: auto;">
                <div style="text-align: center; margin-bottom: 20px;">
                    <div style="width: 80px; height: 80px; border-radius: 50%; 
                               background: linear-gradient(45deg, var(--primary), #ff3300);
                               display: inline-flex; align-items: center; justify-content: center;
                               font-size: 30px; font-weight: 700; color: white; margin-bottom: 15px;">
                        ${channel.avatar}
                    </div>
                    <h3>${channel.name}</h3>
                    <p style="color: var(--text-secondary);">${channel.description || 'Нет описания'}</p>
                    <div style="color: var(--text-secondary); font-size: 14px; margin-top: 10px;">
                        <i class="fas fa-users"></i> ${channel.subscribers.length} подписчиков
                    </div>
                </div>
                
                <div style="margin-bottom: 25px;">
                    <h4 style="margin-bottom: 15px; color: var(--text-secondary);">
                        <i class="fas fa-sliders-h"></i> Настройки канала
                    </h4>
                    <div style="display: flex; flex-direction: column; gap: 10px;">
                        <label style="display: flex; align-items: center; gap: 10px;">
                            <input type="checkbox" ${channel.settings.allowComments ? 'checked' : ''} 
                                   onchange="updateChannelSetting('allowComments', this.checked)">
                            <span>Разрешать комментарии</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 10px;">
                            <input type="checkbox" ${channel.settings.notifySubscribers ? 'checked' : ''} 
                                   onchange="updateChannelSetting('notifySubscribers', this.checked)">
                            <span>Уведомлять подписчиков</span>
                        </label>
                    </div>
                </div>
                
                ${channel.creator === userDB.getCurrentUser()?.id || userDB.isAdmin() ? `
                    <div style="border-top: 1px solid var(--border); padding-top: 20px;">
                        <button onclick="deleteChannel('${channel.id}')" 
                                style="width: 100%; padding: 12px; background: rgba(255,0,0,0.1);
                                       border: 1px solid #ff003c; color: #ff003c;
                                       border-radius: 8px; cursor: pointer;">
                            <i class="fas fa-trash"></i> Удалить канал
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Обновить настройку канала
function updateChannelSetting(setting, value) {
    if (!currentChat || currentChat.type !== 'channel') return;
    
    const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
    const channelIndex = channels.findIndex(c => c.id === currentChat.id);
    
    if (channelIndex !== -1) {
        channels[channelIndex].settings[setting] = value;
        localStorage.setItem('fnx_channels', JSON.stringify(channels));
        showNotification('Настройки', 'Настройки канала обновлены');
    }
}

// Удалить канал
function deleteChannel(channelId) {
    if (confirm('Вы уверены, что хотите удалить канал? Это действие нельзя отменить.')) {
        userDB.deleteChannel(channelId);
        showNotification('Канал', 'Канал удален');
        
        // Закрываем модальное окно
        const modal = document.querySelector('.modal');
        if (modal) modal.remove();
        
        // Обновляем интерфейс
        loadChannels();
        loadChats();
        
        // Показываем заглушку чата
        document.getElementById('chatPlaceholder').style.display = 'flex';
        document.getElementById('activeChat').style.display = 'none';
    }
}

// ================== ЗВОНКИ ==================

// Начать голосовой вызов
function startVoiceCall() {
    if (!currentChat) {
        showNotification('Ошибка', 'Выберите чат для звонка');
        return;
    }
    
    showLoading(true);
    
    setTimeout(() => {
        showLoading(false);
        
        const callModal = document.createElement('div');
        callModal.className = 'modal';
        callModal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.9); z-index: 10000;
            display: flex; align-items: center; justify-content: center;
        `;
        
        callModal.innerHTML = `
            <div style="background: var(--bg-card); border-radius: 20px; width: 90%; max-width: 400px;
                       border: 1px solid var(--border); text-align: center; padding: 30px;">
                <div style="width: 100px; height: 100px; border-radius: 50%; 
                           background: linear-gradient(45deg, #00cc66, #00a854);
                           display: inline-flex; align-items: center; justify-content: center;
                           font-size: 40px; color: white; margin-bottom: 20px;">
                    <i class="fas fa-phone"></i>
                </div>
                <h3 style="margin-bottom: 10px;">Голосовой вызов</h3>
                <p style="color: var(--text-secondary); margin-bottom: 30px;">
                    Вызываем ${currentChat.name}...
                </p>
                <div style="display: flex; justify-content: center; gap: 20px;">
                    <button onclick="endCall()" 
                            style="width: 60px; height: 60px; border-radius: 50%;
                                   background: #ff003c; border: none; color: white;
                                   cursor: pointer; font-size: 20px;">
                        <i class="fas fa-phone-slash"></i>
                    </button>
                </div>
                <div style="margin-top: 30px; color: var(--text-secondary); font-size: 14px;">
                    <i class="fas fa-volume-up"></i> Звук вкл.
                </div>
            </div>
        `;
        
        document.body.appendChild(callModal);
        
        // Симуляция ответа
        setTimeout(() => {
            if (Math.random() > 0.3) { // 70% шанс ответа
                showNotification('Звонок', 'Соединение установлено');
            } else {
                showNotification('Звонок', 'Абонент не отвечает');
                endCall();
            }
        }, 3000);
    }, 1000);
}

// Начать видео вызов
function startVideoCall() {
    if (!currentChat) {
        showNotification('Ошибка', 'Выберите чат для звонка');
        return;
    }
    
    showLoading(true);
    
    setTimeout(() => {
        showLoading(false);
        
        const callModal = document.createElement('div');
        callModal.className = 'modal';
        callModal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.95); z-index: 10000;
            display: flex; flex-direction: column;
        `;
        
        callModal.innerHTML = `
            <div style="flex: 1; position: relative;">
                <!-- Видео собеседника -->
                <div id="remoteVideo" style="width: 100%; height: 100%; 
                       background: var(--bg-darker); display: flex; 
                       align-items: center; justify-content: center;">
                    <div style="text-align: center;">
                        <div style="width: 100px; height: 100px; border-radius: 50%; 
                                   background: linear-gradient(45deg, var(--primary), #ff3300);
                                   display: inline-flex; align-items: center; justify-content: center;
                                   font-size: 40px; color: white; margin-bottom: 20px;">
                            ${currentChat.avatar}
                        </div>
                        <h3>${currentChat.name}</h3>
                        <p style="color: var(--text-secondary);">Соединение...</p>
                    </div>
                </div>
                
                <!-- Собственное видео (миниатюра) -->
                <div id="localVideo" style="position: absolute; bottom: 20px; right: 20px;
                       width: 120px; height: 160px; background: var(--bg-card);
                       border: 2px solid var(--primary); border-radius: 10px; overflow: hidden;">
                    <div style="width: 100%; height: 100%; background: var(--bg-darker);
                               display: flex; align-items: center; justify-content: center;">
                        <i class="fas fa-user" style="font-size: 30px; color: var(--text-secondary);"></i>
                    </div>
                </div>
            </div>
            
            <!-- Панель управления -->
            <div style="background: rgba(17, 17, 17, 0.9); padding: 20px; 
                       display: flex; justify-content: center; gap: 20px;">
                <button onclick="toggleVideoMute()" 
                        style="width: 50px; height: 50px; border-radius: 50%;
                               background: rgba(255,255,255,0.1); border: 1px solid var(--border);
                               color: white; cursor: pointer;">
                    <i class="fas fa-video"></i>
                </button>
                <button onclick="toggleAudioMute()" 
                        style="width: 50px; height: 50px; border-radius: 50%;
                               background: rgba(255,255,255,0.1); border: 1px solid var(--border);
                               color: white; cursor: pointer;">
                    <i class="fas fa-microphone"></i>
                </button>
                <button onclick="endCall()" 
                        style="width: 60px; height: 60px; border-radius: 50%;
                               background: #ff003c; border: none; color: white;
                               cursor: pointer;">
                    <i class="fas fa-phone-slash"></i>
                </button>
                <button onclick="toggleFullscreen()" 
                        style="width: 50px; height: 50px; border-radius: 50%;
                               background: rgba(255,255,255,0.1); border: 1px solid var(--border);
                               color: white; cursor: pointer;">
                    <i class="fas fa-expand"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(callModal);
        
        // Симуляция ответа
        setTimeout(() => {
            if (Math.random() > 0.3) {
                showNotification('Видеозвонок', 'Соединение установлено');
            } else {
                showNotification('Видеозвонок', 'Абонент не отвечает');
                endCall();
            }
        }, 3000);
    }, 1000);
}

// Завершить звонок
function endCall() {
    const callModal = document.querySelector('.modal');
    if (callModal) {
        callModal.remove();
    }
    
    showNotification('Звонок', 'Звонок завершен');
}

// Отключить/включить видео
function toggleVideoMute() {
    showNotification('Видео', 'Видео отключено/включено');
}

// Отключить/включить аудио
function toggleAudioMute() {
    showNotification('Аудио', 'Микрофон отключен/включен');
}

// Полноэкранный режим
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log(`Ошибка включения полноэкранного режима: ${err.message}`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
}

// ================== ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ ==================

// Показать информацию о чате
function showChatInfo() {
    if (!currentChat) return;
    
    let info = `**Название:** ${currentChat.name}\n`;
    info += `**Тип:** ${getChatTypeName(currentChat.type)}\n`;
    info += `**Создан:** ${new Date(currentChat.createdAt).toLocaleDateString('ru-RU')}\n`;
    info += `**ID:** ${currentChat.id}\n`;
    
    if (currentChat.type === 'group') {
        const group = groups.find(g => g.id === currentChat.id);
        if (group) {
            info += `**Участников:** ${group.members.length}\n`;
            info += `**Описание:** ${group.description || 'Нет описания'}\n`;
        }
    } else if (currentChat.type === 'channel') {
        const channel = channels.find(c => c.id === currentChat.id);
        if (channel) {
            info += `**Подписчиков:** ${channel.subscribers.length}\n`;
            info += `**Описание:** ${channel.description || 'Нет описания'}\n`;
        }
    }
    
    alert(info);
}

// Получить название типа чата
function getChatTypeName(type) {
    const types = {
        'private': 'Личный чат',
        'group': 'Группа',
        'channel': 'Канал',
        'support': 'Поддержка',
        'news': 'Новости'
    };
    
    return types[type] || type;
}

// Показать меню чата
function showChatMenu() {
    if (!currentChat) return;
    
    const menu = document.createElement('div');
    menu.style.cssText = `
        position: fixed; background: var(--bg-card); border: 1px solid var(--border);
        border-radius: 8px; padding: 5px 0; min-width: 200px; z-index: 1000;
        box-shadow: 0 5px 20px rgba(0,0,0,0.3);
    `;
    
    const options = [
        { text: 'Информация о чате', icon: 'fa-info-circle', action: showChatInfo },
        { text: 'Очистить историю', icon: 'fa-trash', action: clearChatHistory },
        { text: 'Экспорт чата', icon: 'fa-download', action: exportChat },
        { text: 'Архивировать чат', icon: 'fa-archive', action: archiveChat },
        { text: 'Пожаловаться', icon: 'fa-flag', action: reportChat }
    ];
    
    if (currentChat.type === 'private') {
        options.unshift(
            { text: 'Добавить в контакты', icon: 'fa-user-plus', action: addToContacts }
        );
    }
    
    options.forEach(option => {
        const item = document.createElement('div');
        item.style.cssText = `
            padding: 8px 15px; cursor: pointer; display: flex; align-items: center;
            gap: 10px; color: var(--text-primary); font-size: 14px;
            transition: background 0.3s;
        `;
        item.innerHTML = `<i class="fas ${option.icon}"></i> ${option.text}`;
        item.onclick = () => {
            option.action();
            document.body.removeChild(menu);
        };
        item.onmouseenter = () => item.style.background = 'rgba(255,255,255,0.05)';
        item.onmouseleave = () => item.style.background = 'transparent';
        menu.appendChild(item);
    });
    
    // Позиционируем меню
    menu.style.top = '100px';
    menu.style.right = '20px';
    
    document.body.appendChild(menu);
    
    // Закрыть меню при клике вне его
    setTimeout(() => {
        const closeMenu = (e) => {
            if (!menu.contains(e.target)) {
                document.body.removeChild(menu);
                document.removeEventListener('click', closeMenu);
            }
        };
        document.addEventListener('click', closeMenu);
    });
}

// Добавить в контакты
function addToContacts() {
    if (!currentChat || currentChat.type !== 'private') return;
    
    const otherParticipant = currentChat.participants.find(id => id !== userDB.getCurrentUser()?.id);
    if (otherParticipant) {
        userDB.addContact(userDB.getCurrentUser()?.id, otherParticipant);
        showNotification('Контакты', 'Пользователь добавлен в контакты');
    }
}

// Очистить историю чата
function clearChatHistory() {
    if (!currentChat) return;
    
    if (confirm('Очистить историю этого чата? Это действие нельзя отменить.')) {
        const allMessages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
        const filteredMessages = allMessages.filter(msg => msg.chatId !== currentChat.id);
        
        localStorage.setItem('fnx_messages', JSON.stringify(filteredMessages));
        
        // Обновляем последнее сообщение
        const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
        const chatIndex = chats.findIndex(chat => chat.id === currentChat.id);
        
        if (chatIndex !== -1) {
            chats[chatIndex].lastMessage = 'История очищена';
            chats[chatIndex].lastTime = new Date().toISOString();
            localStorage.setItem('fnx_chats', JSON.stringify(chats));
        }
        
        loadChatMessages(currentChat.id);
        showNotification('Чат', 'История чата очищена');
    }
}

// Экспорт чата
function exportChat() {
    if (!currentChat) return;
    
    const chatMessages = userDB.getMessages(currentChat.id, 1000);
    const exportData = {
        chat: currentChat,
        messages: chatMessages,
        exportDate: new Date().toISOString(),
        totalMessages: chatMessages.length
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `fnx_chat_${currentChat.name}_${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Экспорт', `Экспортировано ${chatMessages.length} сообщений`);
}

// Архивировать чат
function archiveChat() {
    if (!currentChat) return;
    
    const archivedChats = JSON.parse(localStorage.getItem('fnx_archived_chats') || '[]');
    if (!archivedChats.find(chat => chat.id === currentChat.id)) {
        archivedChats.push({
            ...currentChat,
            archivedAt: new Date().toISOString()
        });
        localStorage.setItem('fnx_archived_chats', JSON.stringify(archivedChats));
        
        // Удаляем из активных чатов
        const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
        const filteredChats = chats.filter(chat => chat.id !== currentChat.id);
        localStorage.setItem('fnx_chats', JSON.stringify(filteredChats));
        
        showNotification('Архив', 'Чат перемещен в архив');
        
        // Обновляем интерфейс
        loadChats();
        document.getElementById('chatPlaceholder').style.display = 'flex';
        document.getElementById('activeChat').style.display = 'none';
    }
}

// Пожаловаться на чат
function reportChat() {
    if (!currentChat) return;
    
    const reason = prompt('Укажите причину жалобы:');
    if (reason) {
        const reports = JSON.parse(localStorage.getItem('fnx_reports') || '[]');
        reports.push({
            chatId: currentChat.id,
            chatName: currentChat.name,
            reason: reason,
            reporter: userDB.getCurrentUser()?.username,
            date: new Date().toISOString()
        });
        
        localStorage.setItem('fnx_reports', JSON.stringify(reports));
        showNotification('Жалоба', 'Жалоба отправлена администраторам');
    }
}

// Переключить эмодзи-пикер
function toggleEmojiPicker() {
    showNotification('Эмодзи', 'Эмодзи-пикер (в реальном приложении здесь будет окно с эмодзи)');
    
    const input = document.getElementById('messageInput');
    if (input) {
        const emojis = ['😊', '😂', '❤️', '🔥', '👍', '🎉', '👏', '🙏', '🤔', '😎'];
        const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
        input.value += randomEmoji;
        input.focus();
    }
}

// Прикрепить файл
function attachFile() {
    // Создаем невидимый input для выбора файла
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*,video/*,audio/*,.pdf,.doc,.docx,.txt';
    fileInput.multiple = true;
    
    fileInput.onchange = function(e) {
        const files = Array.from(e.target.files);
        files.forEach(file => {
            // В реальном приложении здесь будет загрузка файла
            showNotification('Файл', `Выбран файл: ${file.name} (${formatFileSize(file.size)})`);
            
            if (file.type.startsWith('image/')) {
                // Для изображений можно показать превью
                const reader = new FileReader();
                reader.onload = function(e) {
                    sendFileMessage(file.name, e.target.result, 'image');
                };
                reader.readAsDataURL(file);
            } else {
                sendFileMessage(file.name, null, 'file');
            }
        });
    };
    
    fileInput.click();
}

// Отправить сообщение с файлом
function sendFileMessage(filename, data, type) {
    const currentUser = userDB.getCurrentUser();
    if (!currentUser || !currentChat) return;
    
    let messageText = `📎 Файл: ${filename}`;
    if (type === 'image' && data) {
        messageText = `🖼️ Изображение: ${filename}`;
    }
    
    const message = userDB.saveMessage(currentChat.id, currentUser.id, messageText, type);
    
    if (data) {
        // Сохраняем данные файла
        const fileData = {
            messageId: message.id,
            filename: filename,
            data: data,
            type: type,
            uploadedAt: new Date().toISOString()
        };
        
        const files = JSON.parse(localStorage.getItem('fnx_files') || '[]');
        files.push(fileData);
        localStorage.setItem('fnx_files', JSON.stringify(files));
    }
    
    updateChatLastMessage(currentChat.id, messageText, message.time);
    loadChatMessages(currentChat.id);
}

// Форматировать размер файла
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Записать голосовое сообщение
function recordVoice() {
    showNotification('Голосовое', 'Нажмите и удерживайте для записи (в разработке)');
    
    // В реальном приложении здесь будет Web Audio API
    setTimeout(() => {
        showNotification('Голосовое', 'Запись завершена');
        
        // Симуляция отправки голосового сообщения
        const currentUser = userDB.getCurrentUser();
        if (currentUser && currentChat) {
            const duration = Math.floor(Math.random() * 60) + 1;
            const messageText = `🎤 Голосовое сообщение (${duration} сек)`;
            
            const message = userDB.saveMessage(currentChat.id, currentUser.id, messageText, 'voice');
            updateChatLastMessage(currentChat.id, messageText, message.time);
            loadChatMessages(currentChat.id);
        }
    }, 2000);
}

// Обработка нажатия клавиш
function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// Добавить контакт
function addContact() {
    const username = prompt('Введите имя пользователя для добавления в контакты:');
    if (!username) return;
    
    const user = userDB.findByUsername(username);
    if (!user) {
        showNotification('Ошибка', 'Пользователь не найден');
        return;
    }
    
    const currentUser = userDB.getCurrentUser();
    if (user.id === currentUser.id) {
        showNotification('Ошибка', 'Нельзя добавить себя в контакты');
        return;
    }
    
    if (userDB.addContact(currentUser.id, user.id)) {
        showNotification('Контакты', `${user.username} добавлен в контакты`);
        loadContacts();
    } else {
        showNotification('Ошибка', 'Не удалось добавить в контакты');
    }
}

// ================== САЙДБАР ==================

function showChats() {
    switchSection('chatsSection', 0);
}

function showContacts() {
    switchSection('contactsSection', 1);
}

function showGroups() {
    switchSection('groupsSection', 2);
}

function showChannels() {
    switchSection('channelsSection', 3);
}

function switchSection(sectionId, tabIndex) {
    document.querySelectorAll('.sidebar-section').forEach(section => {
        section.classList.remove('active');
    });
    
    document.querySelectorAll('.sidebar-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }
    
    const tabs = document.querySelectorAll('.sidebar-tab');
    if (tabs[tabIndex]) {
        tabs[tabIndex].classList.add('active');
    }
}

// ================== УПРАВЛЕНИЕ САЙДБАРОМ ==================

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// ================== АДМИН ПАНЕЛЬ ==================

function toggleAdminPanel() {
    if (!userDB.isAdmin()) {
        showNotification('Ошибка', 'Требуются права администратора');
        return;
    }
    
    const panel = document.getElementById('adminPanel');
    if (panel) {
        panel.classList.toggle('active');
        if (panel.classList.contains('active')) {
            loadAdminData();
        }
    }
}

// Загрузить данные для админ панели
function loadAdminData() {
    loadAdminUsers();
    loadAdminGroups();
    loadAdminChannels();
    loadAdminStats();
}

// Загрузить пользователей для админ панели
function loadAdminUsers() {
    const usersList = document.getElementById('adminUsersList');
    if (!usersList) return;
    
    const users = userDB.getAllUsers();
    
    usersList.innerHTML = '';
    
    users.forEach(user => {
        const userItem = document.createElement('div');
        userItem.className = 'admin-user-item';
        userItem.style.cssText = `
            display: flex; align-items: center; padding: 15px;
            border-radius: 10px; margin-bottom: 10px; 
            background: rgba(255,255,255,0.03); border: 1px solid var(--border);
        `;
        
        userItem.innerHTML = `
            <div style="width: 40px; height: 40px; border-radius: 50%; 
                       background: linear-gradient(45deg, var(--primary), #ff3300);
                       display: flex; align-items: center; justify-content: center;
                       font-weight: 700; color: white; margin-right: 15px;">
                ${user.avatar}
            </div>
            <div style="flex: 1;">
                <div style="font-weight: 600; margin-bottom: 3px;">
                    ${user.username}
                    ${user.isAdmin ? '<span style="color: var(--primary); margin-left: 5px;"><i class="fas fa-crown"></i></span>' : ''}
                    ${user.status === 'banned' ? '<span style="color: #ff003c; margin-left: 5px;"><i class="fas fa-ban"></i></span>' : ''}
                </div>
                <div style="font-size: 12px; color: var(--text-secondary);">
                    ${user.isOnline ? '<span style="color: #00ff00;">онлайн</span>' : '<span style="color: #666;">офлайн</span>'}
                    • ${user.email || 'нет email'}
                    • ${new Date(user.createdAt).toLocaleDateString('ru-RU')}
                </div>
            </div>
            <div style="display: flex; gap: 5px;">
                <button onclick="adminToggleUserStatus('${user.id}')" 
                        style="padding: 6px 12px; background: ${user.status === 'active' ? '#ff003c' : '#00cc66'}; 
                               color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 12px;">
                    ${user.status === 'active' ? 'Забанить' : 'Разбанить'}
                </button>
                <button onclick="adminDeleteUser('${user.id}')" 
                        style="padding: 6px; background: rgba(255,0,0,0.1); 
                               color: #ff003c; border: 1px solid #ff003c; 
                               border-radius: 5px; cursor: pointer; font-size: 12px;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        usersList.appendChild(userItem);
    });
}

// Переключить статус пользователя (админ)
function adminToggleUserStatus(userId) {
    const user = userDB.findById(userId);
    if (!user) return;
    
    const action = user.status === 'active' ? 'ban' : 'unban';
    const confirmMessage = action === 'ban' 
        ? `Забанить пользователя ${user.username}?` 
        : `Разбанить пользователя ${user.username}?`;
    
    if (confirm(confirmMessage)) {
        const success = action === 'ban' 
            ? userDB.banUser(userId) 
            : userDB.unbanUser(userId);
        
        if (success) {
            showNotification('Успех', `Пользователь ${user.username} ${action === 'ban' ? 'забанен' : 'разбанен'}`);
            loadAdminUsers();
        }
    }
}

// Удалить пользователя (админ)
function adminDeleteUser(userId) {
    const user = userDB.findById(userId);
    if (!user) return;
    
    if (confirm(`Удалить пользователя ${user.username}? Это действие нельзя отменить.`)) {
        if (userDB.deleteUser(userId)) {
            showNotification('Успех', `Пользователь ${user.username} удален`);
            loadAdminUsers();
        }
    }
}

// Загрузить группы для админ панели
function loadAdminGroups() {
    const groupsList = document.getElementById('adminGroupsList');
    if (!groupsList) return;
    
    const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
    
    groupsList.innerHTML = '';
    
    groups.forEach(group => {
        const groupItem = document.createElement('div');
        groupItem.className = 'admin-group-item';
        groupItem.style.cssText = `
            display: flex; align-items: center; padding: 15px;
            border-radius: 10px; margin-bottom: 10px; 
            background: rgba(255,255,255,0.03); border: 1px solid var(--border);
        `;
        
        groupItem.innerHTML = `
            <div style="width: 40px; height: 40px; border-radius: 50%; 
                       background: linear-gradient(45deg, #0066ff, #00ccff);
                       display: flex; align-items: center; justify-content: center;
                       font-weight: 700; color: white; margin-right: 15px;">
                ${group.avatar}
            </div>
            <div style="flex: 1;">
                <div style="font-weight: 600; margin-bottom: 3px;">${group.name}</div>
                <div style="font-size: 12px; color: var(--text-secondary);">
                    ${group.members.length} участников • ${group.description || 'нет описания'}
                </div>
            </div>
            <div style="display: flex; gap: 5px;">
                <button onclick="adminDeleteGroup('${group.id}')" 
                        style="padding: 6px; background: rgba(255,0,0,0.1); 
                               color: #ff003c; border: 1px solid #ff003c; 
                               border-radius: 5px; cursor: pointer; font-size: 12px;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        groupsList.appendChild(groupItem);
    });
}

// Удалить группу (админ)
function adminDeleteGroup(groupId) {
    if (confirm('Удалить эту группу? Это действие нельзя отменить.')) {
        if (userDB.deleteGroup(groupId)) {
            showNotification('Успех', 'Группа удалена');
            loadAdminGroups();
            loadGroups();
        }
    }
}

// Загрузить каналы для админ панели
function loadAdminChannels() {
    const channelsList = document.getElementById('adminChannelsList');
    if (!channelsList) return;
    
    const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
    
    channelsList.innerHTML = '';
    
    channels.forEach(channel => {
        const channelItem = document.createElement('div');
        channelItem.className = 'admin-channel-item';
        channelItem.style.cssText = `
            display: flex; align-items: center; padding: 15px;
            border-radius: 10px; margin-bottom: 10px; 
            background: rgba(255,255,255,0.03); border: 1px solid var(--border);
        `;
        
        channelItem.innerHTML = `
            <div style="width: 40px; height: 40px; border-radius: 50%; 
                       background: linear-gradient(45deg, #8a2be2, #ff00ff);
                       display: flex; align-items: center; justify-content: center;
                       font-weight: 700; color: white; margin-right: 15px;">
                ${channel.avatar}
            </div>
            <div style="flex: 1;">
                <div style="font-weight: 600; margin-bottom: 3px;">${channel.name}</div>
                <div style="font-size: 12px; color: var(--text-secondary);">
                    ${channel.subscribers.length} подписчиков • ${channel.description || 'нет описания'}
                </div>
            </div>
            <div style="display: flex; gap: 5px;">
                <button onclick="adminDeleteChannel('${channel.id}')" 
                        style="padding: 6px; background: rgba(255,0,0,0.1); 
                               color: #ff003c; border: 1px solid #ff003c; 
                               border-radius: 5px; cursor: pointer; font-size: 12px;">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        channelsList.appendChild(channelItem);
    });
}

// Удалить канал (админ)
function adminDeleteChannel(channelId) {
    if (confirm('Удалить этот канал? Это действие нельзя отменить.')) {
        if (userDB.deleteChannel(channelId)) {
            showNotification('Успех', 'Канал удален');
            loadAdminChannels();
            loadChannels();
        }
    }
}

// Загрузить статистику для админ панели
function loadAdminStats() {
    const stats = userDB.getSystemStats();
    
    // Можно отобразить статистику в админ панели
    console.log('Системная статистика:', stats);
}

// Показать вкладку админ панели
function showAdminTab(tabId) {
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.admin-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    const tab = document.querySelector(`.admin-tab[onclick*="${tabId}"]`);
    const content = document.getElementById(`${tabId}Tab`);
    
    if (tab) tab.classList.add('active');
    if (content) content.classList.add('active');
}

// Сохранить системные настройки
function saveSystemSettings() {
    const systemName = document.getElementById('systemName').value;
    
    const systemSettings = JSON.parse(localStorage.getItem('fnx_system_settings') || '{}');
    systemSettings.name = systemName;
    systemSettings.updatedAt = new Date().toISOString();
    
    localStorage.setItem('fnx_system_settings', JSON.stringify(systemSettings));
    
    showNotification('Настройки', 'Системные настройки сохранены');
}

// ================== УТИЛИТЫ ==================

function getCurrentTime() {
    const now = new Date();
    return now.toISOString();
}

function showNotification(title, text, duration = 3000) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    const titleEl = document.getElementById('notificationTitle');
    const textEl = document.getElementById('notificationText');
    
    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = text;
    
    notification.style.display = 'flex';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, duration);
}

// ================== ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ ==================

// Инициализация чата
function initializeChat() {
    // Эта функция уже вызывается в DOMContentLoaded
    console.log('FNX Chat инициализирован');
}

// Обновить интерфейс при изменении темы
function updateTheme() {
    const currentUser = userDB.getCurrentUser();
    if (currentUser && currentUser.settings?.theme) {
        selectTheme(currentUser.settings.theme);
    }
}

// Обновить уведомления
function updateNotifications() {
    // Проверяем новые сообщения
    setInterval(() => {
        const currentUser = userDB.getCurrentUser();
        if (!currentUser) return;
        
        const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
        const totalUnread = chats.reduce((sum, chat) => sum + (chat.unread || 0), 0);
        
        if (totalUnread > 0 && document.hidden) {
            // Можно добавить desktop notifications
            console.log(`У вас ${totalUnread} непрочитанных сообщений`);
        }
    }, 60000); // Проверяем каждую минуту
}

// ================== ЭКСПОРТ ФУНКЦИЙ ==================

window.selectChat = selectChat;
window.startChatWithContact = startChatWithContact;
window.selectGroup = selectGroup;
window.selectChannel = selectChannel;
window.sendMessage = sendMessage;
window.toggleSidebar = toggleSidebar;
window.toggleAdminPanel = toggleAdminPanel;
window.showChats = showChats;
window.showContacts = showContacts;
window.showGroups = showGroups;
window.showChannels = showChannels;
window.createNewGroup = createNewGroup;
window.createNewChannel = createNewChannel;
window.startVoiceCall = startVoiceCall;
window.startVideoCall = startVideoCall;
window.showChatInfo = showChatInfo;
window.showChatMenu = showChatMenu;
window.toggleEmojiPicker = toggleEmojiPicker;
window.attachFile = attachFile;
window.recordVoice = recordVoice;
window.handleKeyPress = handleKeyPress;
window.showNewChatModal = showNewChatModal;
window.closeNewChatModal = closeNewChatModal;
window.selectChatType = selectChatType;
window.createPrivateChat = createPrivateChat;
window.createGroupChat = createGroupChat;
window.addContact = addContact;
window.adminBanUser = window.adminBanUser || function() {};
window.adminUnbanUser = window.adminUnbanUser || function() {};
window.adminCreateGroup = window.adminCreateGroup || function() {};
window.adminDeleteGroup = window.adminDeleteGroup || function() {};
window.adminCreateChannel = window.adminCreateChannel || function() {};
window.adminDeleteChannel = window.adminDeleteChannel || function() {};
window.saveSystemSettings = saveSystemSettings;
window.showAdminTab = showAdminTab;
window.endCall = endCall;
window.toggleVideoMute = toggleVideoMute;
window.toggleAudioMute = toggleAudioMute;
window.toggleFullscreen = toggleFullscreen;

// Инициализация
initializeChat();
updateTheme();
updateNotifications();