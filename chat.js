// auth.js - Полная система авторизации FNX Chat
let currentUser = null;
let isAdmin = false;
let searchTimeout = null;
let searchResults = [];

// ================== ИНИЦИАЛИЗАЦИЯ ==================

document.addEventListener('DOMContentLoaded', function() {
    initThemes();
    setupAuthListeners();
    checkAuth();
    setupSearch();
    setupRealTimeUpdates();
});

// ================== ТЕМЫ ==================

function initThemes() {
    const themes = [
        { id: 'red', name: 'Красный', colors: { primary: '#ff003c', bgDark: '#0a0a0a' }},
        { id: 'blue', name: 'Синий', colors: { primary: '#0066ff', bgDark: '#000a1a' }},
        { id: 'purple', name: 'Фиолетовый', colors: { primary: '#8a2be2', bgDark: '#0a000a' }},
        { id: 'green', name: 'Зелёный', colors: { primary: '#00cc66', bgDark: '#000a05' }},
        { id: 'orange', name: 'Оранжевый', colors: { primary: '#ff6600', bgDark: '#0a0500' }},
        { id: 'pink', name: 'Розовый', colors: { primary: '#ff1493', bgDark: '#0a0007' }},
        { id: 'cyan', name: 'Бирюзовый', colors: { primary: '#00ccff', bgDark: '#000a0a' }},
        { id: 'yellow', name: 'Жёлтый', colors: { primary: '#ffd700', bgDark: '#0a0a00' }}
    ];
    
    const dropdown = document.getElementById('themesDropdown');
    if (dropdown) {
        dropdown.innerHTML = '';
        themes.forEach(theme => {
            const option = document.createElement('div');
            option.className = 'theme-option';
            option.style.background = theme.colors.primary;
            option.title = theme.name;
            option.onclick = () => selectTheme(theme.id);
            dropdown.appendChild(option);
        });
    }
    
    const savedTheme = localStorage.getItem('fnx_theme') || 'red';
    selectTheme(savedTheme);
}

function selectTheme(themeId) {
    const themes = {
        red: { primary: '#ff003c', bgDark: '#0a0a0a' },
        blue: { primary: '#0066ff', bgDark: '#000a1a' },
        purple: { primary: '#8a2be2', bgDark: '#0a000a' },
        green: { primary: '#00cc66', bgDark: '#000a05' },
        orange: { primary: '#ff6600', bgDark: '#0a0500' },
        pink: { primary: '#ff1493', bgDark: '#0a0007' },
        cyan: { primary: '#00ccff', bgDark: '#000a0a' },
        yellow: { primary: '#ffd700', bgDark: '#0a0a00' }
    };
    
    const theme = themes[themeId];
    if (!theme) return;
    
    document.documentElement.style.setProperty('--primary', theme.primary);
    document.documentElement.style.setProperty('--bg-dark', theme.bgDark);
    localStorage.setItem('fnx_theme', themeId);
}

function toggleThemes() {
    const dropdown = document.getElementById('themesDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'grid' ? 'none' : 'grid';
    }
}

// ================== ПОИСК ==================

function setupSearch() {
    const searchInput = document.getElementById('chatSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.trim();
            
            if (searchTimeout) {
                clearTimeout(searchTimeout);
            }
            
            searchTimeout = setTimeout(() => {
                if (searchTerm.length >= 2) {
                    performUserSearch(searchTerm);
                } else {
                    clearSearchResults();
                }
            }, 300);
        });
    }
}

function performUserSearch(query) {
    showLoading(true);
    
    setTimeout(() => {
        const results = userDB.search(query);
        showLoading(false);
        
        if (results.length > 0) {
            searchResults = results;
            displaySearchResults(results, query);
        } else {
            showNotification('Поиск', 'Пользователи не найдены');
            clearSearchResults();
        }
    }, 500);
}

function displaySearchResults(results, query) {
    const activeSection = document.querySelector('.sidebar-section.active');
    if (!activeSection) return;
    
    const listId = activeSection.querySelector('.chats-list, .contacts-list, .groups-list, .channels-list')?.id;
    if (!listId) return;
    
    const list = document.getElementById(listId);
    if (!list) return;
    
    if (!list.dataset.originalContent) {
        list.dataset.originalContent = list.innerHTML;
    }
    
    list.innerHTML = '';
    
    const header = document.createElement('div');
    header.className = 'search-results-header';
    header.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding: 10px;">
            <h4 style="color: var(--primary); font-size: 14px;">
                <i class="fas fa-search"></i> Найдено ${results.length} пользователей
            </h4>
            <button onclick="clearSearchResults()" 
                    style="background: none; border: none; color: var(--text-secondary); cursor: pointer; padding: 5px;">
                <i class="fas fa-times"></i> Очистить
            </button>
        </div>
    `;
    list.appendChild(header);
    
    results.forEach(user => {
        const item = document.createElement('div');
        item.className = 'search-result-item';
        item.innerHTML = `
            <div style="display: flex; align-items: center; width: 100%;">
                <div class="contact-avatar ${user.isOnline ? 'online' : 'offline'}" 
                     style="width: 45px; height: 45px; font-size: 18px; margin-right: 12px;">
                    ${user.avatar}
                </div>
                <div style="flex: 1;">
                    <div style="font-weight: 600; margin-bottom: 3px; font-size: 14px;">
                        ${user.username}
                        ${user.role === 'admin' ? 
                            '<span style="color: var(--primary); margin-left: 5px; font-size: 12px;"><i class="fas fa-crown"></i></span>' : ''}
                    </div>
                    <div style="font-size: 11px; color: var(--text-secondary);">
                        ${user.isOnline ? 
                            '<span style="color: #00ff00;"><i class="fas fa-circle"></i> онлайн</span>' : 
                            '<span style="color: #666;"><i class="fas fa-circle"></i> офлайн</span>'}
                        ${user.bio ? ` • ${user.bio.substring(0, 30)}${user.bio.length > 30 ? '...' : ''}` : ''}
                    </div>
                </div>
                <div style="display: flex; gap: 5px;">
                    <button onclick="startChatWithSearchResult('${user.id}', '${user.username}', '${user.avatar}'); event.stopPropagation();" 
                            style="background: var(--primary); color: white; border: none; padding: 6px 12px; border-radius: 5px; cursor: pointer; font-size: 12px;">
                        <i class="fas fa-comment"></i>
                    </button>
                    <button onclick="showUserProfile('${user.id}'); event.stopPropagation();" 
                            style="background: rgba(255,255,255,0.1); color: white; border: 1px solid var(--border); padding: 6px; border-radius: 5px; cursor: pointer; font-size: 12px;">
                        <i class="fas fa-info"></i>
                    </button>
                </div>
            </div>
        `;
        
        item.onclick = () => showUserProfile(user.id);
        list.appendChild(item);
    });
}

function clearSearchResults() {
    const lists = ['chatsList', 'contactsList', 'groupsList', 'channelsList'];
    
    lists.forEach(listId => {
        const list = document.getElementById(listId);
        if (list && list.dataset.originalContent) {
            list.innerHTML = list.dataset.originalContent;
            delete list.dataset.originalContent;
        }
    });
    
    const searchInput = document.getElementById('chatSearch');
    if (searchInput) {
        searchInput.value = '';
    }
    
    searchResults = [];
}

// ================== РЕАЛЬНОЕ ВРЕМЯ ==================

function setupRealTimeUpdates() {
    setInterval(() => {
        if (currentUser) {
            updateOnlineStatus();
        }
    }, 30000);
    
    document.addEventListener('mousemove', updateUserActivity);
    document.addEventListener('keypress', updateUserActivity);
}

function updateUserActivity() {
    if (currentUser) {
        currentUser.lastSeen = new Date().toISOString();
        userDB.updateUser(currentUser.id, { lastSeen: currentUser.lastSeen });
    }
}

function updateOnlineStatus() {
    if (!currentUser) return;
    
    userDB.updateUser(currentUser.id, { 
        isOnline: true,
        lastSeen: new Date().toISOString()
    });
    
    const users = userDB.getAllUsers();
    users.forEach(user => {
        if (user.id !== currentUser.id) {
            const lastSeen = new Date(user.lastSeen);
            const now = new Date();
            const diffMinutes = (now - lastSeen) / (1000 * 60);
            
            if (user.isOnline && diffMinutes > 5) {
                userDB.updateUser(user.id, { isOnline: false });
            } else if (!user.isOnline && diffMinutes < 1) {
                userDB.updateUser(user.id, { isOnline: true });
            }
        }
    });
}

// ================== АВТОРИЗАЦИЯ ==================

function setupAuthListeners() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value;
            
            if (!username || !password) {
                showNotification('Ошибка', 'Заполните все поля');
                return;
            }
            
            login(username, password);
        });
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('regUsername').value.trim();
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;
            
            if (!username || !password) {
                showNotification('Ошибка', 'Заполните все поля');
                return;
            }
            
            if (password !== confirmPassword) {
                showNotification('Ошибка', 'Пароли не совпадают');
                return;
            }
            
            register(username, password);
        });
    }
}

function showTab(tabName) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginTab = document.querySelector('.auth-tab:nth-child(1)');
    const registerTab = document.querySelector('.auth-tab:nth-child(2)');
    
    if (tabName === 'login') {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
    } else {
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
    }
}

// ================== ВХОД/РЕГИСТРАЦИЯ ==================

function login(username, password) {
    showLoading(true);
    
    setTimeout(() => {
        const result = userDB.authenticate(username, password);
        
        showLoading(false);
        
        if (result.success) {
            currentUser = result.user;
            isAdmin = result.user.isAdmin || result.user.role === 'admin';
            showMainInterface();
            showNotification('Успешно!', 'Вход выполнен');
            
            checkSync();
            updateProfileDisplay();
            setupUserIntegration();
            updateLoginStats();
        } else {
            showNotification('Ошибка', result.message);
        }
    }, 800);
}

function register(username, password) {
    showLoading(true);
    
    setTimeout(() => {
        const result = userDB.createUser(username, password);
        
        showLoading(false);
        
        if (result.success) {
            const loginResult = userDB.authenticate(username, password);
            
            if (loginResult.success) {
                currentUser = loginResult.user;
                isAdmin = loginResult.user.isAdmin || loginResult.user.role === 'admin';
                showMainInterface();
                showNotification('Успех!', 'Регистрация и вход выполнены');
                
                checkSync();
                updateProfileDisplay();
                setupUserIntegration();
                showWelcomeMessage(username);
            } else {
                showNotification('Ошибка', 'Регистрация успешна, но вход не удался');
            }
        } else {
            showNotification('Ошибка', result.message);
        }
    }, 800);
}

function checkAuth() {
    if (userDB.isAuthenticated()) {
        currentUser = userDB.getCurrentUser();
        isAdmin = userDB.isAdmin();
        showMainInterface();
        
        checkSync();
        updateProfileDisplay();
        setupUserIntegration();
    }
}

// ================== ГЛАВНЫЙ ИНТЕРФЕЙС ==================

function showMainInterface() {
    const authScreen = document.getElementById('authScreen');
    const mainContainer = document.getElementById('mainContainer');
    
    if (authScreen) authScreen.style.display = 'none';
    if (mainContainer) mainContainer.style.display = 'block';
    
    if (currentUser) {
        const userDisplayName = document.getElementById('userDisplayName');
        const userAvatar = document.getElementById('userAvatar');
        const modalUserName = document.getElementById('modalUserName');
        const modalUserAvatar = document.getElementById('modalUserAvatar');
        
        if (userDisplayName) userDisplayName.textContent = currentUser.username;
        if (userAvatar) userAvatar.textContent = currentUser.avatar;
        if (modalUserName) modalUserName.textContent = currentUser.username;
        if (modalUserAvatar) modalUserAvatar.textContent = currentUser.avatar;
        
        loadChats();
        loadContacts();
        loadGroups();
        loadChannels();
        
        const adminBtn = document.getElementById('adminPanelBtn');
        if (adminBtn) {
            adminBtn.style.display = isAdmin ? 'flex' : 'none';
        }
        
        updateOnlineStatusDisplay();
        loadUserStats();
    }
}

// ================== ЧАТЫ ==================

function loadChats() {
    if (!currentUser) return;
    
    const chats = userDB.getChatsForUser(currentUser.id);
    renderChats(chats);
}

function renderChats(chats) {
    const chatsList = document.getElementById('chatsList');
    if (!chatsList) return;
    
    chatsList.innerHTML = '';
    
    if (chats.length === 0) {
        chatsList.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                <i class="fas fa-comments" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Нет активных чатов</p>
                <button onclick="showNewChatModal()" 
                        style="margin-top: 15px; padding: 10px 20px; background: var(--primary); 
                               color: white; border: none; border-radius: 8px; cursor: pointer;">
                    Начать первый чат
                </button>
            </div>
        `;
        return;
    }
    
    chats.forEach(chat => {
        const chatItem = document.createElement('div');
        chatItem.className = 'chat-item';
        chatItem.dataset.chatId = chat.id;
        chatItem.innerHTML = `
            <div class="chat-avatar">${chat.avatar}</div>
            <div class="chat-info">
                <div class="chat-name">${chat.name}</div>
                <div class="chat-last-message">${chat.lastMessage}</div>
            </div>
            <div class="chat-meta">
                <div class="chat-time">${formatTime(chat.lastTime)}</div>
                ${chat.unread > 0 ? `<div class="unread-count">${chat.unread}</div>` : ''}
            </div>
        `;
        
        chatItem.addEventListener('click', () => selectChat(chat.id, chat));
        chatsList.appendChild(chatItem);
    });
    
    if (!chatsList.dataset.originalContent) {
        chatsList.dataset.originalContent = chatsList.innerHTML;
    }
}

function selectChat(chatId, chatData) {
    const chatPlaceholder = document.getElementById('chatPlaceholder');
    const activeChat = document.getElementById('activeChat');
    
    if (chatPlaceholder) chatPlaceholder.style.display = 'none';
    if (activeChat) activeChat.style.display = 'block';
    
    if (chatData) {
        const chatName = document.getElementById('currentChatName');
        const chatAvatar = document.getElementById('currentChatAvatar');
        
        if (chatName) chatName.textContent = chatData.name;
        if (chatAvatar) chatAvatar.textContent = chatData.avatar;
    }
    
    loadMessagesForChat(chatId);
    
    document.querySelectorAll('.chat-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.chatId === chatId) {
            item.classList.add('active');
        }
    });
}

function loadMessagesForChat(chatId) {
    const messagesContainer = document.getElementById('messagesContainer');
    if (!messagesContainer) return;
    
    messagesContainer.innerHTML = '';
    
    const messages = userDB.getMessages(chatId) || [];
    
    if (messages.length === 0) {
        messagesContainer.innerHTML = `
            <div style="text-align: center; padding: 40px 20px; color: var(--text-secondary);">
                <i class="fas fa-comments" style="font-size: 40px; margin-bottom: 15px; opacity: 0.5;"></i>
                <p>Нет сообщений</p>
                <p style="font-size: 14px; margin-top: 10px;">Начните общение первым!</p>
            </div>
        `;
        return;
    }
    
    messages.forEach(message => {
        const isCurrentUser = currentUser && message.sender === currentUser.id;
        const messageElement = document.createElement('div');
        messageElement.className = `message ${isCurrentUser ? 'sent' : 'received'}`;
        
        if (!isCurrentUser) {
            const sender = userDB.findById(message.sender);
            messageElement.innerHTML = `
                <div class="message-sender-avatar">${sender ? sender.avatar : '?'}</div>
                <div class="message-content">
                    <div class="message-sender">${sender ? sender.username : 'Неизвестный'}</div>
                    <div>${message.text}</div>
                    <div class="message-time">${formatTime(message.time)}</div>
                </div>
            `;
        } else {
            messageElement.innerHTML = `
                <div class="message-content">
                    <div>${message.text}</div>
                    <div class="message-time">${formatTime(message.time)}</div>
                </div>
            `;
        }
        
        messagesContainer.appendChild(messageElement);
    });
    
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    if (!messageInput || !currentUser) return;
    
    const text = messageInput.value.trim();
    if (!text) return;
    
    const activeChat = document.querySelector('.chat-item.active');
    if (!activeChat) {
        showNotification('Ошибка', 'Выберите чат');
        return;
    }
    
    const chatId = activeChat.dataset.chatId;
    const message = userDB.saveMessage(chatId, currentUser.id, text);
    
    if (message) {
        messageInput.value = '';
        loadMessagesForChat(chatId);
        updateChatLastMessage(chatId, text, message.time);
    }
}

function updateChatLastMessage(chatId, text, time) {
    const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
    const chatIndex = chats.findIndex(chat => chat.id === chatId);
    
    if (chatIndex === -1) return false;
    
    chats[chatIndex].lastMessage = text.length > 30 ? text.substring(0, 30) + '...' : text;
    chats[chatIndex].lastTime = time;
    localStorage.setItem('fnx_chats', JSON.stringify(chats));
    
    loadChats();
    return true;
}

// ================== КОНТАКТЫ ==================

function loadContacts() {
    if (!currentUser) return;
    
    const contacts = userDB.getContacts(currentUser.id);
    renderContacts(contacts);
}

function renderContacts(contacts) {
    const contactsList = document.getElementById('contactsList');
    if (!contactsList) return;
    
    contactsList.innerHTML = '';
    
    if (contacts.length === 0) {
        contactsList.innerHTML = `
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
    
    contacts.forEach(contact => {
        const contactItem = document.createElement('div');
        contactItem.className = 'contact-item';
        contactItem.innerHTML = `
            <div class="contact-avatar ${contact.isOnline ? 'online' : 'offline'}">${contact.avatar}</div>
            <div class="contact-info">
                <div class="contact-name">${contact.username}</div>
                <div class="contact-status">${contact.isOnline ? 'онлайн' : 'офлайн'}</div>
            </div>
        `;
        
        contactItem.onclick = () => startChatWithContact(contact.id, contact.username, contact.avatar);
        contactsList.appendChild(contactItem);
    });
    
    if (!contactsList.dataset.originalContent) {
        contactsList.dataset.originalContent = contactsList.innerHTML;
    }
}

function startChatWithContact(contactId, contactName, contactAvatar) {
    if (!currentUser) {
        showNotification('Ошибка', 'Войдите в систему');
        return;
    }
    
    const chat = userDB.getOrCreateChat(currentUser.id, contactId);
    if (chat) {
        selectChat(chat.id, {
            id: chat.id,
            name: contactName,
            avatar: contactAvatar,
            type: 'private'
        });
        showNotification('Чат', `Начат чат с ${contactName}`);
    }
}

// ================== ГРУППЫ ==================

function loadGroups() {
    const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
    const userGroups = groups.filter(group => 
        currentUser && group.members.includes(currentUser.id)
    );
    
    renderGroups(userGroups);
}

function renderGroups(groups) {
    const groupsList = document.getElementById('groupsList');
    if (!groupsList) return;
    
    groupsList.innerHTML = '';
    
    if (groups.length === 0) {
        groupsList.innerHTML = `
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
    
    groups.forEach(group => {
        const groupItem = document.createElement('div');
        groupItem.className = 'group-item';
        groupItem.innerHTML = `
            <div class="group-avatar">${group.avatar}</div>
            <div class="group-info">
                <div class="group-name">${group.name}</div>
                <div class="group-members">${group.members.length} участников</div>
            </div>
        `;
        
        groupItem.onclick = () => selectGroup(group.id);
        groupsList.appendChild(groupItem);
    });
    
    if (!groupsList.dataset.originalContent) {
        groupsList.dataset.originalContent = groupsList.innerHTML;
    }
}

function selectGroup(groupId) {
    const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
    const group = groups.find(g => g.id === groupId);
    
    if (!group) {
        showNotification('Ошибка', 'Группа не найдена');
        return;
    }
    
    selectChat(groupId, {
        id: group.id,
        name: group.name,
        avatar: group.avatar,
        type: 'group'
    });
    
    showNotification('Группа', `Открыта группа: ${group.name}`);
}

// ================== КАНАЛЫ ==================

function loadChannels() {
    const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
    const userChannels = channels.filter(channel => 
        currentUser && channel.subscribers.includes(currentUser.id)
    );
    
    renderChannels(userChannels);
}

function renderChannels(channels) {
    const channelsList = document.getElementById('channelsList');
    if (!channelsList) return;
    
    channelsList.innerHTML = '';
    
    if (channels.length === 0) {
        channelsList.innerHTML = `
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
    
    channels.forEach(channel => {
        const channelItem = document.createElement('div');
        channelItem.className = 'channel-item';
        channelItem.innerHTML = `
            <div class="channel-avatar">${channel.avatar}</div>
            <div class="channel-info">
                <div class="channel-name">${channel.name}</div>
                <div class="channel-subscribers">${channel.subscribers.length} подписчиков</div>
            </div>
        `;
        
        channelItem.onclick = () => selectChannel(channel.id);
        channelsList.appendChild(channelItem);
    });
    
    if (!channelsList.dataset.originalContent) {
        channelsList.dataset.originalContent = channelsList.innerHTML;
    }
}

function selectChannel(channelId) {
    const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
    const channel = channels.find(c => c.id === channelId);
    
    if (!channel) {
        showNotification('Ошибка', 'Канал не найдена');
        return;
    }
    
    selectChat(channelId, {
        id: channel.id,
        name: channel.name,
        avatar: channel.avatar,
        type: 'channel'
    });
    
    showNotification('Канал', `Открыт канал: ${channel.name}`);
}

// ================== ПРОФИЛЬ ==================

function showProfileModal() {
    updateProfileDetails();
    document.getElementById('profileModal').style.display = 'flex';
}

function closeProfileModal() {
    document.getElementById('profileModal').style.display = 'none';
}

function updateProfileDisplay() {
    if (!currentUser) return;
    
    document.getElementById('userDisplayName').textContent = currentUser.username;
    document.getElementById('userAvatar').textContent = currentUser.avatar;
    document.getElementById('modalUserName').textContent = currentUser.username;
    document.getElementById('modalUserAvatar').textContent = currentUser.avatar;
    
    const statusElement = document.getElementById('modalUserStatus');
    if (statusElement) {
        statusElement.innerHTML = `
            <i class="fas fa-circle" style="color: ${currentUser.isOnline ? '#00ff00' : '#666'}"></i>
            ${currentUser.isOnline ? 'Онлайн' : 'Офлайн'}
            ${currentUser.lastSeen ? ` • Был(а) ${formatLastSeen(currentUser.lastSeen)}` : ''}
        `;
    }
    
    updateProfileDetails();
}

function updateProfileDetails() {
    const profileModal = document.getElementById('profileModal');
    if (profileModal && currentUser) {
        let detailsHtml = '';
        
        if (currentUser.bio) {
            detailsHtml += `<p style="color: var(--text-secondary); margin: 10px 0;">${currentUser.bio}</p>`;
        }
        
        if (currentUser.location) {
            detailsHtml += `<p style="font-size: 14px; margin: 5px 0;">
                <i class="fas fa-map-marker-alt"></i> ${currentUser.location}
            </p>`;
        }
        
        if (currentUser.email) {
            detailsHtml += `<p style="font-size: 14px; margin: 5px 0;">
                <i class="fas fa-envelope"></i> ${currentUser.email}
            </p>`;
        }
        
        const detailsContainer = document.getElementById('profileDetails');
        if (detailsContainer) {
            detailsContainer.innerHTML = detailsHtml;
        }
    }
}

function changeAvatar() {
    const avatars = ['F', 'N', 'X', 'A', 'B', 'C', 'D', 'E', 'Г', 'П', 'М', 'Ю', '⚡', '🌟', '🎯', '🔥'];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
    
    if (currentUser && userDB.updateUser(currentUser.id, { avatar: randomAvatar })) {
        currentUser.avatar = randomAvatar;
        userDB.setCurrentUser(currentUser);
        
        document.getElementById('userAvatar').textContent = randomAvatar;
        document.getElementById('modalUserAvatar').textContent = randomAvatar;
        
        showNotification('Аватар обновлен', 'Ваш аватар был успешно изменен');
    }
}

function changeUsername() {
    const newName = prompt('Введите новое имя:', currentUser.username);
    if (newName && newName.trim()) {
        const trimmedName = newName.trim();
        
        if (trimmedName.length < 3) {
            showNotification('Ошибка', 'Имя должно быть от 3 символов');
            return;
        }
        
        if (userDB.exists(trimmedName) && trimmedName !== currentUser.username) {
            showNotification('Ошибка', 'Имя уже занято');
            return;
        }
        
        if (userDB.updateUser(currentUser.id, { username: trimmedName })) {
            currentUser.username = trimmedName;
            userDB.setCurrentUser(currentUser);
            
            document.getElementById('userDisplayName').textContent = trimmedName;
            document.getElementById('modalUserName').textContent = trimmedName;
            
            showNotification('Имя изменено', `Теперь вы известны как ${trimmedName}`);
        }
    }
}

function logout() {
    if (confirm('Вы уверены, что хотите выйти?')) {
        showLoading(true);
        
        setTimeout(() => {
            userDB.logout();
            showLoading(false);
            location.reload();
        }, 1000);
    }
}

// ================== УТИЛИТЫ ==================

function formatTime(timeString) {
    const time = new Date(timeString);
    const now = new Date();
    const diffDays = Math.floor((now - time) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return time.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
        return 'вчера';
    } else if (diffDays < 7) {
        return time.toLocaleDateString('ru-RU', { weekday: 'short' });
    } else {
        return time.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    }
}

function formatLastSeen(lastSeen) {
    const now = new Date();
    const seen = new Date(lastSeen);
    const diffMinutes = Math.floor((now - seen) / (1000 * 60));
    
    if (diffMinutes < 1) return 'только что';
    if (diffMinutes < 60) return `${diffMinutes} мин назад`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} ч назад`;
    return `${Math.floor(diffMinutes / 1440)} дн назад`;
}

function showLoading(show) {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        loadingScreen.style.display = show ? 'flex' : 'none';
    }
}

function showNotification(title, text, duration = 3000) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    
    const titleEl = document.getElementById('notificationTitle');
    const textEl = document.getElementById('notificationText');
    
    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = text;
    
    notification.style.display = 'flex';
    notification.style.animation = 'slideInRight 0.3s ease-out';
    
    setTimeout(() => {
        notification.style.display = 'none';
    }, duration);
}

function updateOnlineStatusDisplay() {
    const statusElements = document.querySelectorAll('.chat-status, #userStatus, #modalUserStatus');
    statusElements.forEach(el => {
        if (el.id === 'userStatus' || el.id === 'modalUserStatus') {
            el.innerHTML = `<i class="fas fa-circle" style="color: #00ff00;"></i> онлайн`;
        }
    });
}

function loadUserStats() {
    if (!currentUser) return;
    
    const stats = userDB.getStats();
    console.log('Статистика системы:', stats);
}

function updateLoginStats() {
    const loginStats = JSON.parse(localStorage.getItem('fnx_login_stats') || '{"count": 0, "lastLogin": null}');
    loginStats.count++;
    loginStats.lastLogin = new Date().toISOString();
    loginStats.lastUser = currentUser.username;
    localStorage.setItem('fnx_login_stats', JSON.stringify(loginStats));
}

function showWelcomeMessage(username) {
    setTimeout(() => {
        const welcomeMessages = [
            `Добро пожаловать в FNX Chat, ${username}! 🎉`,
            `Рады видеть вас, ${username}! Начните общение прямо сейчас.`,
            `${username}, вы успешно присоединились к FNX Chat!`,
            `Приветствуем, ${username}! Исследуйте все возможности чата.`
        ];
        
        const randomMessage = welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)];
        showNotification('Добро пожаловать!', randomMessage);
    }, 1000);
}

function setupUserIntegration() {
    if (!currentUser) return;
    
    setTimeout(() => {
        if (currentUser.telegramData) {
            addTelegramIntegrationButton();
        }
        
        if (currentUser.whatsappData) {
            addWhatsAppIntegrationButton();
        }
    }, 500);
}

function checkSync() {
    const syncData = userDB.getSyncData();
    if (syncData && syncData.lastSync) {
        const lastSync = new Date(syncData.lastSync);
        const now = new Date();
        const diffHours = (now - lastSync) / (1000 * 60 * 60);
        
        if (diffHours > 1) {
            showNotification('Синхронизация', 'Проверяем обновления...');
            setTimeout(() => {
                autoSyncWithCloud();
            }, 1500);
        }
    } else {
        setTimeout(() => {
            showNotification('Синхронизация', 'Настраиваем ваши данные...');
            performFirstSync();
        }, 2000);
    }
}

function autoSyncWithCloud() {
    showLoading(true);
    
    setTimeout(() => {
        const mockCloudData = {
            contacts: ['Sendexo', 'admin2', 'admin3'],
            settings: { theme: currentUser.settings.theme || 'red' },
            groups: ['group_main'],
            lastBackup: new Date().toISOString()
        };
        
        userDB.saveSyncData(mockCloudData);
        showLoading(false);
        
        showNotification('Синхронизация', 'Данные синхронизированы с облаком');
    }, 2000);
}

function performFirstSync() {
    const syncData = {
        firstSync: new Date().toISOString(),
        device: navigator.userAgent,
        contacts: currentUser.contacts,
        groups: currentUser.groups,
        settings: currentUser.settings
    };
    
    userDB.saveSyncData(syncData);
    showNotification('Синхронизация', 'Ваши данные сохранены в облаке');
}

// ================== ИНТЕГРАЦИИ ==================

function registerWithTelegram() {
    showLoading(true);
    
    setTimeout(() => {
        const mockTelegramUser = {
            id: Math.floor(Math.random() * 1000000),
            username: `tg_${Date.now().toString().slice(-6)}`,
            first_name: 'Telegram',
            last_name: 'User',
            photo_url: null,
            language_code: 'ru'
        };
        
        const result = userDB.registerWithTelegram(mockTelegramUser);
        showLoading(false);
        
        if (result.success) {
            currentUser = result.user;
            isAdmin = result.user.isAdmin || result.user.role === 'admin';
            showMainInterface();
            showNotification('Успех!', 'Telegram аккаунт подключен');
            
            updateProfileDisplay();
            addTelegramIntegrationButton();
        } else {
            showNotification('Ошибка', result.message);
        }
    }, 1500);
}

function addTelegramIntegrationButton() {
    const integrationSection = document.querySelector('.integration-section');
    if (!integrationSection) return;
    
    const existingBtn = integrationSection.querySelector('.telegram');
    if (existingBtn) return;
    
    const telegramBtn = document.createElement('button');
    telegramBtn.className = 'integration-btn telegram';
    telegramBtn.innerHTML = `
        <i class="fab fa-telegram" style="color: #0088cc;"></i>
        <span>${currentUser.telegramData ? 'Telegram подключен' : 'Подключить Telegram'}</span>
        ${currentUser.telegramData ? '<i class="fas fa-check" style="margin-left: auto; color: #00ff00;"></i>' : ''}
    `;
    
    telegramBtn.onclick = function() {
        if (currentUser.telegramData) {
            if (confirm('Отключить Telegram аккаунт?')) {
                userDB.unlinkTelegram(currentUser.id);
                currentUser.telegramData = null;
                showNotification('Telegram', 'Аккаунт отключен');
                telegramBtn.innerHTML = `
                    <i class="fab fa-telegram" style="color: #0088cc;"></i>
                    <span>Подключить Telegram</span>
                `;
            }
        } else {
            registerWithTelegram();
        }
    };
    
    integrationSection.appendChild(telegramBtn);
}

function syncWithWhatsApp() {
    showLoading(true);
    
    setTimeout(() => {
        const mockWhatsAppData = {
            profile: {
                phone: '+7' + Math.floor(9000000000 + Math.random() * 1000000000),
                name: 'WhatsApp User',
                status: 'Online',
                profile_pic: null,
                about: 'Привет! Я использую FNX Chat'
            },
            contacts: [
                { id: 'wa_1', name: 'Друг WhatsApp', phone: '+79001112233', isWhatsAppUser: true },
                { id: 'wa_2', name: 'Коллега', phone: '+79002223344', isWhatsAppUser: true },
                { id: 'wa_3', name: 'Семья', phone: '+79003334455', isWhatsAppUser: true }
            ],
            chats: [
                { id: 'chat_1', name: 'WhatsApp группа', lastMessage: 'Привет всем!', time: '12:30', unread: 3 }
            ],
            statuses: [
                { id: 'status_1', text: 'Работаю над проектом', time: '10:00' }
            ]
        };
        
        const success = userDB.syncWithWhatsApp(mockWhatsAppData);
        showLoading(false);
        
        if (success) {
            showNotification('Синхронизация', 'WhatsApp данные успешно синхронизированы');
            loadContacts();
            addWhatsAppIntegrationButton();
        } else {
            showNotification('Ошибка', 'Не удалось синхронизировать с WhatsApp');
        }
    }, 2000);
}

function addWhatsAppIntegrationButton() {
    const integrationSection = document.querySelector('.integration-section');
    if (!integrationSection) return;
    
    const existingBtn = integrationSection.querySelector('.whatsapp');
    if (existingBtn) return;
    
    const whatsappBtn = document.createElement('button');
    whatsappBtn.className = 'integration-btn whatsapp';
    whatsappBtn.innerHTML = `
        <i class="fab fa-whatsapp" style="color: #25D366;"></i>
        <span>${currentUser.whatsappData ? 'WhatsApp синхронизирован' : 'Синхронизировать WhatsApp'}</span>
        ${currentUser.whatsappData ? '<i class="fas fa-check" style="margin-left: auto; color: #00ff00;"></i>' : ''}
    `;
    
    whatsappBtn.onclick = function() {
        if (currentUser.whatsappData) {
            if (confirm('Обновить данные WhatsApp?')) {
                syncWithWhatsApp();
            }
        } else {
            syncWithWhatsApp();
        }
    };
    
    integrationSection.appendChild(whatsappBtn);
}

// ================== ФУНКЦИИ ИЗ HTML ==================

function showUserProfile(userId) {
    const user = userDB.findById(userId);
    if (!user) {
        showNotification('Ошибка', 'Пользователь не найден');
        return;
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.9); z-index: 10000;
        display: flex; align-items: center; justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="background: var(--bg-card); border-radius: 20px; width: 90%; max-width: 500px;
                   border: 1px solid var(--border); padding: 30px; position: relative;">
            <button onclick="this.parentElement.parentElement.remove()" 
                    style="position: absolute; top: 15px; right: 15px; background: none; 
                           border: none; color: var(--text-primary); font-size: 24px; cursor: pointer;">
                ×
            </button>
            
            <div style="text-align: center; margin-bottom: 25px;">
                <div style="width: 100px; height: 100px; border-radius: 50%; 
                           background: linear-gradient(45deg, var(--primary), #ff3300);
                           display: inline-flex; align-items: center; justify-content: center;
                           font-size: 40px; font-weight: 700; color: white; margin-bottom: 15px;">
                    ${user.avatar}
                </div>
                <h3 style="margin-bottom: 5px;">${user.username}</h3>
                <div style="color: ${user.isOnline ? '#00ff00' : '#666'}; margin-bottom: 10px;">
                    <i class="fas fa-circle"></i> ${user.isOnline ? 'онлайн' : 'офлайн'}
                    ${user.lastSeen ? ` • Был(а) ${formatLastSeen(user.lastSeen)}` : ''}
                </div>
                ${user.role === 'admin' ? 
                    '<div style="color: var(--primary); margin-bottom: 10px;"><i class="fas fa-crown"></i> Администратор</div>' : ''}
                ${user.status === 'banned' ? 
                    '<div style="color: #ff003c; margin-bottom: 10px;"><i class="fas fa-ban"></i> Заблокирован</div>' : ''}
            </div>
            
            <div style="margin-bottom: 25px; background: rgba(255,255,255,0.03); padding: 20px; border-radius: 10px;">
                ${user.bio ? `<div style="margin-bottom: 15px; color: var(--text-secondary);">${user.bio}</div>` : ''}
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
                    ${user.email ? `
                        <div style="color: var(--text-secondary);">Email:</div>
                        <div>${user.email}</div>
                    ` : ''}
                    
                    ${user.phone ? `
                        <div style="color: var(--text-secondary);">Телефон:</div>
                        <div>${user.phone}</div>
                    ` : ''}
                    
                    ${user.location ? `
                        <div style="color: var(--text-secondary);">Местоположение:</div>
                        <div>${user.location}</div>
                    ` : ''}
                    
                    <div style="color: var(--text-secondary);">Зарегистрирован:</div>
                    <div>${new Date(user.createdAt).toLocaleDateString('ru-RU')}</div>
                    
                    <div style="color: var(--text-secondary);">Статус:</div>
                    <div>${user.status === 'active' ? 'Активен' : 'Заблокирован'}</div>
                </div>
            </div>
            
            <div style="display: flex; gap: 10px;">
                <button onclick="startChatWithSearchResult('${user.id}', '${user.username}', '${user.avatar}'); 
                                 this.parentElement.parentElement.parentElement.remove()"
                        style="flex: 1; padding: 12px; background: var(--primary); color: white;
                               border: none; border-radius: 8px; cursor: pointer; font-size: 14px;">
                    <i class="fas fa-comment"></i> Написать сообщение
                </button>
                
                ${currentUser && currentUser.id !== user.id ? `
                    <button onclick="userDB.addContact('${currentUser.id}', '${user.id}'); 
                                     showNotification('Контакты', 'Пользователь добавлен в контакты'); 
                                     this.parentElement.parentElement.parentElement.remove()"
                            style="padding: 12px; background: rgba(255,255,255,0.1); color: white;
                                   border: 1px solid var(--border); border-radius: 8px; cursor: pointer;">
                        <i class="fas fa-user-plus"></i>
                    </button>
                ` : ''}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function startChatWithSearchResult(userId, username, avatar) {
    const currentUser = userDB.getCurrentUser();
    if (!currentUser) {
        showNotification('Ошибка', 'Войдите в систему');
        return;
    }
    
    if (currentUser.id === userId) {
        showNotification('Ошибка', 'Нельзя начать чат с самим собой');
        return;
    }
    
    const chat = userDB.getOrCreateChat(currentUser.id, userId);
    if (chat) {
        selectChat(chat.id, {
            name: username,
            avatar: avatar,
            id: chat.id
        });
        showNotification('Чат', `Начат чат с ${username}`);
        clearSearchResults();
    }
}

function showAllSearchResults(results) {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.9); z-index: 10000;
        display: flex; align-items: center; justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="background: var(--bg-card); border-radius: 15px; width: 90%; max-width: 600px;
                   border: 1px solid var(--border); max-height: 80vh; overflow: hidden;">
            <div style="padding: 20px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center;">
                <h3 style="color: var(--primary);">
                    <i class="fas fa-search"></i> Результаты поиска (${results.length})
                </h3>
                <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                        style="background: none; border: none; color: var(--text-primary); font-size: 24px; cursor: pointer;">
                    ×
                </button>
            </div>
            <div style="padding: 20px; max-height: 60vh; overflow-y: auto;" id="searchResultsList">
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const resultsList = document.getElementById('searchResultsList');
    results.forEach((user, index) => {
        const userItem = document.createElement('div');
        userItem.style.cssText = `
            display: flex; align-items: center; padding: 15px; 
            border-radius: 10px; margin-bottom: 10px; background: rgba(255,255,255,0.03);
            border: 1px solid var(--border); cursor: pointer; transition: all 0.3s;
        `;
        userItem.innerHTML = `
            <div style="display: flex; align-items: center; width: 100%;">
                <div style="width: 40px; height: 40px; border-radius: 50%; 
                           background: linear-gradient(45deg, var(--primary), #ff3300);
                           display: flex; align-items: center; justify-content: center;
                           font-weight: 700; color: white; margin-right: 15px; font-size: 16px;">
                    ${user.avatar}
                </div>
                <div style="flex: 1;">
                    <div style="font-weight: 600; margin-bottom: 3px;">
                        ${user.username}
                        ${user.role === 'admin' ? '<span style="color: var(--primary); margin-left: 5px;"><i class="fas fa-crown"></i> Админ</span>' : ''}
                    </div>
                    <div style="font-size: 12px; color: var(--text-secondary);">
                        ${user.isOnline ? '<span style="color: #00ff00;"><i class="fas fa-circle"></i> онлайн</span>' : '<span style="color: #666;"><i class="fas fa-circle"></i> офлайн</span>'}
                        ${user.email ? ` • ${user.email}` : ''}
                    </div>
                    ${user.bio ? `<div style="font-size: 12px; color: var(--text-secondary); margin-top: 5px;">${user.bio}</div>` : ''}
                </div>
                <div style="display: flex; gap: 8px;">
                    <button onclick="startChatWithSearchResult('${user.id}', '${user.username}', '${user.avatar}'); event.stopPropagation();" 
                            style="background: var(--primary); color: white; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-size: 12px;">
                        <i class="fas fa-comment"></i> Чат
                    </button>
                </div>
            </div>
        `;
        
        userItem.onclick = () => {
            modal.remove();
            showUserProfile(user.id);
        };
        
        resultsList.appendChild(userItem);
    });
}

function exportSearchResults() {
    if (searchResults.length === 0) {
        showNotification('Экспорт', 'Нет результатов для экспорта');
        return;
    }
    
    const exportData = {
        query: document.getElementById('chatSearch').value,
        results: searchResults,
        exportDate: new Date().toISOString(),
        total: searchResults.length
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `fnx_search_${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Экспорт', `Экспортировано ${searchResults.length} результатов`);
}

function adminToggleBan(userId) {
    if (!isAdmin) {
        showNotification('Ошибка', 'Требуются права администратора');
        return;
    }
    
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
            
            const modal = document.querySelector('.modal');
            if (modal) {
                modal.remove();
            }
        } else {
            showNotification('Ошибка', 'Не удалось выполнить действие');
        }
    }
}

function changeBio() {
    const newBio = prompt('Введите новую информацию о себе:', currentUser.bio || '');
    if (newBio !== null) {
        if (userDB.updateUser(currentUser.id, { bio: newBio })) {
            currentUser.bio = newBio;
            userDB.setCurrentUser(currentUser);
            updateProfileDetails();
            showNotification('Информация обновлена', 'Ваша биография изменена');
        }
    }
}

// ================== ФУНКЦИИ ИЗ HTML (ПРОСТЫЕ) ==================

function showForgotPassword() {
    const email = prompt('Введите ваш email для восстановления пароля:');
    if (email) {
        showNotification('Восстановление', 'Инструкция отправлена на ' + email);
    }
}

function showTerms() {
    alert('Условия использования FNX Chat:\n\n1. Не спамить\n2. Уважать других пользователей\n3. Не нарушать законы\n4. Сохранять конфиденциальность');
}

function quickRegister(type) {
    const names = {
        'user': ['Алексей', 'Мария', 'Дмитрий', 'Анна', 'Сергей'],
        'tester': ['Тестер1', 'Тестер2', 'Тестер3', 'Багхантер', 'Квалёр']
    };
    
    const randomName = names[type][Math.floor(Math.random() * names[type].length)];
    const randomNum = Math.floor(Math.random() * 1000);
    const username = `${randomName}${randomNum}`;
    const password = 'test123';
    
    document.getElementById('regUsername').value = username;
    document.getElementById('regPassword').value = password;
    document.getElementById('regConfirmPassword').value = password;
    
    showNotification('Быстрая регистрация', `Имя: ${username}\nПароль: ${password}`);
}

function showNewChatModal() {
    document.getElementById('newChatModal').style.display = 'flex';
}

function closeNewChatModal() {
    document.getElementById('newChatModal').style.display = 'none';
}

function selectChatType(type) {
    document.querySelectorAll('.chat-type-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.chat-form').forEach(form => {
        form.style.display = 'none';
    });
    
    const activeBtn = document.querySelector(`[onclick="selectChatType('${type}')"]`);
    if (activeBtn) activeBtn.classList.add('active');
    
    const formId = `${type}ChatForm`;
    const form = document.getElementById(formId);
    if (form) form.style.display = 'block';
}

function addContact() {
    const username = prompt('Введите имя пользователя для добавления в контакты:');
    if (username && currentUser) {
        const user = userDB.findByUsername(username);
        if (user) {
            userDB.addContact(currentUser.id, user.id);
            showNotification('Контакты', `Пользователь ${username} добавлен в контакты`);
            loadContacts();
        } else {
            showNotification('Ошибка', 'Пользователь не найден');
        }
    }
}

function createNewGroup() {
    const name = prompt('Введите название группы:');
    if (name && currentUser) {
        const group = userDB.createGroup(name, 'Новая группа', currentUser.id);
        showNotification('Группа', `Группа "${name}" создана`);
        loadGroups();
    }
}

function createNewChannel() {
    const name = prompt('Введите название канала:');
    if (name && currentUser) {
        const channel = userDB.createChannel(name, 'Новый канал', currentUser.id);
        showNotification('Канал', `Канал "${name}" создан`);
        loadChannels();
    }
}

// ================== ЭКСПОРТ ФУНКЦИЙ ==================

window.registerWithTelegram = registerWithTelegram;
window.syncWithWhatsApp = syncWithWhatsApp;
window.clearSearchResults = clearSearchResults;
window.startChatWithSearchResult = startChatWithSearchResult;
window.showUserProfile = showUserProfile;
window.adminToggleBan = adminToggleBan;
window.changeBio = changeBio;
window.showAllSearchResults = showAllSearchResults;
window.exportSearchResults = exportSearchResults;
window.showTab = showTab;
window.selectTheme = selectTheme;
window.toggleThemes = toggleThemes;
window.showProfileModal = showProfileModal;
window.closeProfileModal = closeProfileModal;
window.changeAvatar = changeAvatar;
window.changeUsername = changeUsername;
window.logout = logout;
window.selectChat = selectChat;
window.startChatWithContact = startChatWithContact;
window.selectGroup = selectGroup;
window.selectChannel = selectChannel;
window.showNewChatModal = showNewChatModal;
window.closeNewChatModal = closeNewChatModal;
window.createNewGroup = createNewGroup;
window.createNewChannel = createNewChannel;
window.addContact = addContact;
window.showForgotPassword = showForgotPassword;
window.showTerms = showTerms;
window.quickRegister = quickRegister;
window.selectChatType = selectChatType;
window.sendMessage = sendMessage;