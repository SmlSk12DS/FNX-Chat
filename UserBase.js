// UserBase.js - Полная база данных пользователей FNX Chat
class UserDatabase {
    constructor() {
        this.dbName = 'fnx_users_db';
        this.currentUserKey = 'fnx_current_user';
        this.syncKey = 'fnx_sync_data';
        this.telegramKey = 'fnx_telegram_data';
        this.whatsappKey = 'fnx_whatsapp_data';
        this.initDatabase();
    }

    initDatabase() {
        let users = this.getAllUsers();
        
        if (users.length === 0) {
            const initialUsers = [
                {
                    id: 'Sendexo',
                    username: 'Sendexo',
                    password: 'Sendexoofficial222',
                    avatar: 'A',
                    role: 'admin',
                    isAdmin: true,
                    createdAt: new Date().toISOString(),
                    isOnline: true,
                    status: 'active',
                    contacts: [],
                    groups: [],
                    settings: {},
                    email: 'sendexo@fnx.chat',
                    phone: '+79001234567',
                    telegramData: null,
                    whatsappData: null,
                    lastSync: null,
                    lastSeen: new Date().toISOString(),
                    bio: 'Основатель FNX Chat',
                    location: 'Москва',
                    website: 'https://fnx.chat'
                },
                {
                    id: 'AdminSecurity',
                    username: 'DimaYr',
                    password: 'DmitryiYrvaev2323',
                    avatar: 'B',
                    role: 'admin',
                    isAdmin: true,
                    createdAt: new Date().toISOString(),
                    isOnline: true,
                    status: 'active',
                    contacts: [],
                    groups: [],
                    settings: {},
                    email: 'admin2@fnx.chat',
                    phone: '+79002345678',
                    telegramData: null,
                    whatsappData: null,
                    lastSync: null,
                    lastSeen: new Date().toISOString(),
                    bio: 'Администратор по защите мессенджера',
                    location: 'Санкт-Петербург'
                },
                {
                    id: 'admin3',
                    username: 'admin3',
                    password: 'XyZ987!@#qWe456$%^',
                    avatar: 'C',
                    role: 'banned',
                    isAdmin: true,
                    createdAt: new Date().toISOString(),
                    isOnline: true,
                    status: 'active',
                    contacts: [],
                    groups: [],
                    settings: {},
                    email: 'admin3@fnx.chat',
                    phone: '+79003456789',
                    telegramData: null,
                    whatsappData: null,
                    lastSync: null,
                    lastSeen: new Date().toISOString(),
                    bio: 'Модератор чата',
                    location: 'Новосибирск'
                },
                {
                    id: 'user_001',
                    username: 'Гость',
                    password: 'guest123',
                    avatar: 'Г',
                    role: 'user',
                    isAdmin: false,
                    createdAt: new Date().toISOString(),
                    isOnline: true,
                    status: 'active',
                    contacts: ['Sendexo'],
                    groups: ['group_main'],
                    settings: { theme: 'red', notifications: true },
                    email: 'guest@fnx.chat',
                    phone: '',
                    telegramData: null,
                    whatsappData: null,
                    lastSync: null,
                    lastSeen: new Date().toISOString(),
                    bio: 'Тестовый пользователь'
                },
                {
                    id: 'user_002',
                    username: 'Тестер',
                    password: 'test123',
                    avatar: 'Т',
                    role: 'user',
                    isAdmin: false,
                    createdAt: new Date().toISOString(),
                    isOnline: false,
                    status: 'active',
                    contacts: [],
                    groups: [],
                    settings: {},
                    email: 'tester@fnx.chat',
                    phone: '+79004567890',
                    telegramData: null,
                    whatsappData: null,
                    lastSync: null,
                    lastSeen: new Date(Date.now() - 3600000).toISOString(),
                    bio: 'QA тестировщик'
                }
            ];
            
            this.saveAllUsers(initialUsers);
            
            // Инициализируем группы
            this.initGroups();
            this.initChannels();
        }
    }

    initGroups() {
        let groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        if (groups.length === 0) {
            groups = [
                {
                    id: 'group_main',
                    name: 'Общий чат FNX',
                    avatar: 'Ф',
                    description: 'Основной чат сообщества FNX',
                    creator: 'Sendexo',
                    createdAt: new Date().toISOString(),
                    members: ['Sendexo', 'admin2', 'admin3', 'user_001'],
                    isPublic: true,
                    messages: [
                        {
                            id: 'msg_1',
                            sender: 'Sendexo',
                            text: 'Добро пожаловать в FNX Chat!',
                            time: new Date().toISOString(),
                            type: 'system'
                        }
                    ],
                    settings: {
                        allowInvites: true,
                        allowMessages: true,
                        adminOnlyMessages: false,
                        maxMembers: 1000
                    },
                    admins: ['Sendexo', 'admin2', 'admin3']
                }
            ];
            localStorage.setItem('fnx_groups', JSON.stringify(groups));
        }
    }

    initChannels() {
        let channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        if (channels.length === 0) {
            channels = [
                {
                    id: 'channel_news',
                    name: 'Новости FNX',
                    avatar: 'Н',
                    description: 'Официальные новости и обновления',
                    creator: 'Sendexo',
                    createdAt: new Date().toISOString(),
                    subscribers: ['Sendexo', 'admin2', 'admin3', 'user_001'],
                    isPublic: true,
                    messages: [
                        {
                            id: 'news_1',
                            sender: 'Система',
                            text: 'Добро пожаловать в канал новостей FNX!',
                            time: new Date().toISOString(),
                            type: 'announcement'
                        }
                    ],
                    settings: {
                        allowComments: false,
                        notifySubscribers: true
                    }
                },
                {
                    id: 'channel_updates',
                    name: 'Обновления',
                    avatar: 'О',
                    description: 'Обновления системы и фиксы',
                    creator: 'admin2',
                    createdAt: new Date().toISOString(),
                    subscribers: ['Sendexo', 'admin2', 'admin3'],
                    isPublic: true,
                    messages: [],
                    settings: {
                        allowComments: true,
                        notifySubscribers: true
                    }
                }
            ];
            localStorage.setItem('fnx_channels', JSON.stringify(channels));
        }
    }

    getAllUsers() {
        try {
            const usersJson = localStorage.getItem(this.dbName);
            return usersJson ? JSON.parse(usersJson) : [];
        } catch (error) {
            console.error('Ошибка чтения базы данных:', error);
            return [];
        }
    }

    saveAllUsers(users) {
        try {
            localStorage.setItem(this.dbName, JSON.stringify(users));
            return true;
        } catch (error) {
            console.error('Ошибка сохранения базы данных:', error);
            return false;
        }
    }

    findByUsername(username) {
        const users = this.getAllUsers();
        return users.find(user => user.username.toLowerCase() === username.toLowerCase());
    }

    findById(userId) {
        const users = this.getAllUsers();
        return users.find(user => user.id === userId);
    }

    exists(username) {
        return this.findByUsername(username) !== undefined;
    }

    createUser(username, password, email = '', phone = '', bio = '') {
        const users = this.getAllUsers();
        
        if (this.exists(username)) {
            return { success: false, message: 'Пользователь с таким именем уже существует' };
        }

        if (username.length < 3) {
            return { success: false, message: 'Имя должно содержать минимум 3 символа' };
        }

        if (password.length < 4) {
            return { success: false, message: 'Пароль должен содержать минимум 4 символа' };
        }

        if (username.includes('admin') && !this.isStrongPassword(password)) {
            return { 
                success: false, 
                message: 'Пароль администратора должен быть сложнее: минимум 8 символов, заглавные и строчные буквы, цифры, спецсимволы' 
            };
        }

        const newUser = {
            id: 'user_' + Date.now(),
            username: username,
            password: password,
            avatar: this.generateAvatar(username),
            role: 'user',
            isAdmin: false,
            createdAt: new Date().toISOString(),
            isOnline: true,
            status: 'active',
            lastLogin: new Date().toISOString(),
            lastSeen: new Date().toISOString(),
            contacts: ['Sendexo'],
            groups: ['group_main'],
            blockedUsers: [],
            settings: {
                theme: 'red',
                notifications: true,
                privacy: 'public',
                sound: true,
                autoplayMedia: false
            },
            stats: {
                messages: 0,
                groups: 1,
                contacts: 1
            },
            email: email,
            phone: phone,
            bio: bio || `Привет, я ${username}!`,
            location: '',
            website: '',
            telegramData: null,
            whatsappData: null,
            lastSync: null
        };

        users.push(newUser);
        
        // Добавляем в общую группу
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        const mainGroup = groups.find(g => g.id === 'group_main');
        if (mainGroup && !mainGroup.members.includes(newUser.id)) {
            mainGroup.members.push(newUser.id);
            localStorage.setItem('fnx_groups', JSON.stringify(groups));
        }

        const saved = this.saveAllUsers(users);
        
        if (saved) {
            return { success: true, user: newUser, message: 'Регистрация успешна' };
        } else {
            return { success: false, message: 'Ошибка сохранения пользователя' };
        }
    }

    generateAvatar(username) {
        const firstChar = username.charAt(0).toUpperCase();
        const avatars = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
        return avatars.includes(firstChar) ? firstChar : 'U';
    }

    isStrongPassword(password) {
        const minLength = 8;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChars = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
        
        return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChars;
    }

    authenticate(username, password) {
        const user = this.findByUsername(username);
        
        if (!user) {
            return { success: false, message: 'Пользователь не найден' };
        }

        if (user.password !== password) {
            return { success: false, message: 'Неверный пароль' };
        }

        if (user.status !== 'active') {
            return { success: false, message: 'Аккаунт заблокирован' };
        }

        user.isOnline = true;
        user.lastLogin = new Date().toISOString();
        user.lastSeen = new Date().toISOString();
        
        this.updateUser(user.id, user);
        this.setCurrentUser(user);

        return { success: true, user: user, message: 'Вход выполнен' };
    }

    updateUser(userId, updates) {
        const users = this.getAllUsers();
        const index = users.findIndex(u => u.id === userId);
        
        if (index === -1) return false;
        
        users[index] = { ...users[index], ...updates };
        
        // Обновляем текущего пользователя если это он
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            this.setCurrentUser(users[index]);
        }
        
        return this.saveAllUsers(users);
    }

    deleteUser(userId) {
        const users = this.getAllUsers();
        const filtered = users.filter(u => u.id !== userId);
        
        // Удаляем из групп
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        groups.forEach(group => {
            if (group.members.includes(userId)) {
                group.members = group.members.filter(id => id !== userId);
            }
            if (group.admins && group.admins.includes(userId)) {
                group.admins = group.admins.filter(id => id !== userId);
            }
        });
        localStorage.setItem('fnx_groups', JSON.stringify(groups));
        
        // Удаляем из каналов
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        channels.forEach(channel => {
            if (channel.subscribers.includes(userId)) {
                channel.subscribers = channel.subscribers.filter(id => id !== userId);
            }
        });
        localStorage.setItem('fnx_channels', JSON.stringify(channels));
        
        return this.saveAllUsers(filtered);
    }

    setCurrentUser(user) {
        localStorage.setItem(this.currentUserKey, JSON.stringify(user));
    }

    getCurrentUser() {
        const userJson = localStorage.getItem(this.currentUserKey);
        return userJson ? JSON.parse(userJson) : null;
    }

    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    isAdmin() {
        const user = this.getCurrentUser();
        return user && (user.isAdmin === true || user.role === 'admin');
    }

    logout() {
        const user = this.getCurrentUser();
        if (user) {
            this.updateUser(user.id, { 
                isOnline: false,
                lastSeen: new Date().toISOString()
            });
        }
        localStorage.removeItem(this.currentUserKey);
        return true;
    }

    search(query) {
        const users = this.getAllUsers();
        const term = query.toLowerCase();
        
        return users.filter(user => 
            user.username.toLowerCase().includes(term) ||
            (user.email && user.email.toLowerCase().includes(term)) ||
            (user.phone && user.phone.includes(term)) ||
            (user.bio && user.bio.toLowerCase().includes(term))
        ).map(user => ({
            id: user.id,
            username: user.username,
            avatar: user.avatar,
            isOnline: user.isOnline,
            role: user.role,
            email: user.email,
            phone: user.phone,
            bio: user.bio,
            status: user.status
        }));
    }

    getOnlineUsers() {
        const users = this.getAllUsers();
        return users.filter(user => user.isOnline);
    }

    addContact(userId, contactId) {
        const user = this.findById(userId);
        if (!user) return false;

        if (!user.contacts.includes(contactId)) {
            user.contacts.push(contactId);
            return this.updateUser(userId, { contacts: user.contacts });
        }
        return true;
    }

    removeContact(userId, contactId) {
        const user = this.findById(userId);
        if (!user) return false;

        user.contacts = user.contacts.filter(id => id !== contactId);
        return this.updateUser(userId, { contacts: user.contacts });
    }

    getContacts(userId) {
        const user = this.findById(userId);
        if (!user) return [];
        
        const allUsers = this.getAllUsers();
        return user.contacts.map(contactId => 
            allUsers.find(u => u.id === contactId)
        ).filter(Boolean);
    }

    getStats() {
        const users = this.getAllUsers();
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        
        return {
            users: {
                total: users.length,
                online: users.filter(u => u.isOnline).length,
                admins: users.filter(u => u.isAdmin || u.role === 'admin').length,
                banned: users.filter(u => u.status === 'banned').length
            },
            groups: {
                total: groups.length,
                members: groups.reduce((sum, group) => sum + group.members.length, 0)
            },
            channels: {
                total: channels.length,
                subscribers: channels.reduce((sum, channel) => sum + channel.subscribers.length, 0)
            }
        };
    }

    // СИНХРОНИЗАЦИЯ
    saveSyncData(data) {
        try {
            localStorage.setItem(this.syncKey, JSON.stringify({
                ...data,
                lastSync: new Date().toISOString(),
                device: navigator.userAgent
            }));
            return true;
        } catch (error) {
            console.error('Ошибка сохранения синхронизации:', error);
            return false;
        }
    }

    getSyncData() {
        try {
            const data = localStorage.getItem(this.syncKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Ошибка чтения синхронизации:', error);
            return null;
        }
    }

    syncWithDevice(deviceData) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return false;

        // Объединяем контакты
        if (deviceData.contacts) {
            const uniqueContacts = [...new Set([...currentUser.contacts, ...deviceData.contacts])];
            this.updateUser(currentUser.id, { contacts: uniqueContacts });
        }

        // Объединяем группы
        if (deviceData.groups) {
            const currentGroups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
            deviceData.groups.forEach(deviceGroup => {
                const existingGroup = currentGroups.find(g => g.id === deviceGroup.id);
                if (!existingGroup) {
                    currentGroups.push(deviceGroup);
                }
            });
            localStorage.setItem('fnx_groups', JSON.stringify(currentGroups));
        }

        // Объединяем настройки
        if (deviceData.settings) {
            this.updateUser(currentUser.id, { 
                settings: { ...currentUser.settings, ...deviceData.settings }
            });
        }

        this.updateUser(currentUser.id, { 
            lastSync: new Date().toISOString() 
        });

        this.saveSyncData({
            contacts: currentUser.contacts,
            groups: deviceData.groups || [],
            settings: currentUser.settings
        });

        return true;
    }

    // TELEGRAM ИНТЕГРАЦИЯ
    saveTelegramData(userId, telegramData) {
        const user = this.findById(userId);
        if (!user) return false;

        const data = {
            ...telegramData,
            linkedAt: new Date().toISOString(),
            lastUpdate: new Date().toISOString(),
            isLinked: true
        };

        return this.updateUser(userId, { 
            telegramData: data,
            lastSync: new Date().toISOString()
        });
    }

    getTelegramData(userId) {
        const user = this.findById(userId);
        return user ? user.telegramData : null;
    }

    unlinkTelegram(userId) {
        return this.updateUser(userId, { 
            telegramData: null 
        });
    }

    registerWithTelegram(telegramUser) {
        const username = telegramUser.username || `tg_${telegramUser.id}`;
        
        const users = this.getAllUsers();
        const existingUser = users.find(u => 
            u.telegramData && u.telegramData.id === telegramUser.id
        );

        if (existingUser) {
            return this.authenticate(existingUser.username, existingUser.password);
        }

        const password = this.generateSecurePassword();
        const result = this.createUser(username, password, telegramUser.email || '');
        
        if (result.success) {
            this.saveTelegramData(result.user.id, {
                id: telegramUser.id,
                username: telegramUser.username,
                first_name: telegramUser.first_name,
                last_name: telegramUser.last_name,
                photo_url: telegramUser.photo_url,
                language_code: telegramUser.language_code,
                is_bot: telegramUser.is_bot || false
            });
            
            return this.authenticate(username, password);
        }
        
        return result;
    }

    // WHATSAPP ИНТЕГРАЦИЯ
    saveWhatsAppData(userId, whatsappData) {
        const user = this.findById(userId);
        if (!user) return false;

        const data = {
            ...whatsappData,
            linkedAt: new Date().toISOString(),
            lastUpdate: new Date().toISOString(),
            isLinked: true
        };

        return this.updateUser(userId, { 
            whatsappData: data,
            lastSync: new Date().toISOString()
        });
    }

    getWhatsAppData(userId) {
        const user = this.findById(userId);
        return user ? user.whatsappData : null;
    }

    unlinkWhatsApp(userId) {
        return this.updateUser(userId, { 
            whatsappData: null 
        });
    }

    syncWithWhatsApp(whatsappData) {
        const currentUser = this.getCurrentUser();
        if (!currentUser) return false;

        // Сохраняем контакты из WhatsApp
        if (whatsappData.contacts) {
            const whatsappContactIds = whatsappData.contacts.map(c => `wa_${c.id}`);
            const uniqueContacts = [...new Set([...currentUser.contacts, ...whatsappContactIds])];
            this.updateUser(currentUser.id, { contacts: uniqueContacts });
            
            // Сохраняем контакты в отдельное хранилище
            localStorage.setItem(`fnx_whatsapp_contacts_${currentUser.id}`, JSON.stringify(whatsappData.contacts));
        }

        // Сохраняем данные профиля WhatsApp
        if (whatsappData.profile) {
            this.saveWhatsAppData(currentUser.id, whatsappData.profile);
        }

        // Сохраняем чаты
        if (whatsappData.chats) {
            this.saveWhatsAppChats(currentUser.id, whatsappData.chats);
        }

        // Синхронизируем статусы
        if (whatsappData.statuses) {
            localStorage.setItem(`fnx_whatsapp_statuses_${currentUser.id}`, JSON.stringify(whatsappData.statuses));
        }

        this.updateUser(currentUser.id, { 
            lastSync: new Date().toISOString() 
        });

        return true;
    }

    saveWhatsAppChats(userId, chats) {
        const whatsappChats = JSON.parse(localStorage.getItem('fnx_whatsapp_chats') || '{}');
        whatsappChats[userId] = {
            chats: chats,
            lastSync: new Date().toISOString(),
            count: chats.length
        };
        localStorage.setItem('fnx_whatsapp_chats', JSON.stringify(whatsappChats));
    }

    getWhatsAppChats(userId) {
        const whatsappChats = JSON.parse(localStorage.getItem('fnx_whatsapp_chats') || '{}');
        return whatsappChats[userId] || null;
    }

    // УТИЛИТЫ
    generateSecurePassword() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?';
        let password = '';
        for (let i = 0; i < 12; i++) {
            password += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return password;
    }

    isUsernameAvailable(username) {
        return !this.exists(username);
    }

    getAllAdmins() {
        const users = this.getAllUsers();
        return users.filter(user => user.isAdmin || user.role === 'admin');
    }

    banUser(userId) {
        return this.updateUser(userId, { 
            status: 'banned',
            isOnline: false 
        });
    }

    unbanUser(userId) {
        return this.updateUser(userId, { 
            status: 'active' 
        });
    }

    getBannedUsers() {
        const users = this.getAllUsers();
        return users.filter(user => user.status === 'banned');
    }

    // ГРУППЫ
    createGroup(name, description, creatorId, isPublic = true) {
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        
        const newGroup = {
            id: 'group_' + Date.now(),
            name: name,
            avatar: name.charAt(0).toUpperCase(),
            description: description,
            creator: creatorId,
            createdAt: new Date().toISOString(),
            members: [creatorId],
            isPublic: isPublic,
            messages: [],
            settings: {
                allowInvites: true,
                allowMessages: true,
                adminOnlyMessages: false,
                maxMembers: 1000
            },
            admins: [creatorId]
        };

        groups.push(newGroup);
        localStorage.setItem('fnx_groups', JSON.stringify(groups));
        
        // Добавляем группу пользователю
        const creator = this.findById(creatorId);
        if (creator && !creator.groups.includes(newGroup.id)) {
            creator.groups.push(newGroup.id);
            this.updateUser(creatorId, { groups: creator.groups });
        }

        return newGroup;
    }

    joinGroup(groupId, userId) {
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        const groupIndex = groups.findIndex(g => g.id === groupId);
        
        if (groupIndex === -1) return false;
        
        if (!groups[groupIndex].members.includes(userId)) {
            groups[groupIndex].members.push(userId);
            localStorage.setItem('fnx_groups', JSON.stringify(groups));
            
            // Добавляем группу пользователю
            const user = this.findById(userId);
            if (user && !user.groups.includes(groupId)) {
                user.groups.push(groupId);
                this.updateUser(userId, { groups: user.groups });
            }
            
            return true;
        }
        
        return false;
    }

    leaveGroup(groupId, userId) {
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        const groupIndex = groups.findIndex(g => g.id === groupId);
        
        if (groupIndex === -1) return false;
        
        groups[groupIndex].members = groups[groupIndex].members.filter(id => id !== userId);
        
        // Удаляем из админов если был админом
        if (groups[groupIndex].admins && groups[groupIndex].admins.includes(userId)) {
            groups[groupIndex].admins = groups[groupIndex].admins.filter(id => id !== userId);
        }
        
        localStorage.setItem('fnx_groups', JSON.stringify(groups));
        
        // Удаляем группу у пользователя
        const user = this.findById(userId);
        if (user) {
            user.groups = user.groups.filter(id => id !== groupId);
            this.updateUser(userId, { groups: user.groups });
        }
        
        return true;
    }

    deleteGroup(groupId) {
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        const filtered = groups.filter(g => g.id !== groupId);
        
        // Удаляем группу у всех пользователей
        const users = this.getAllUsers();
        users.forEach(user => {
            if (user.groups.includes(groupId)) {
                user.groups = user.groups.filter(id => id !== groupId);
                this.updateUser(user.id, { groups: user.groups });
            }
        });
        
        localStorage.setItem('fnx_groups', JSON.stringify(filtered));
        return true;
    }

    // КАНАЛЫ
    createChannel(name, description, creatorId, isPublic = true) {
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        
        const newChannel = {
            id: 'channel_' + Date.now(),
            name: name,
            avatar: name.charAt(0).toUpperCase(),
            description: description,
            creator: creatorId,
            createdAt: new Date().toISOString(),
            subscribers: [creatorId],
            isPublic: isPublic,
            messages: [],
            settings: {
                allowComments: false,
                notifySubscribers: true
            }
        };

        channels.push(newChannel);
        localStorage.setItem('fnx_channels', JSON.stringify(channels));
        
        return newChannel;
    }

    subscribeChannel(channelId, userId) {
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        const channelIndex = channels.findIndex(c => c.id === channelId);
        
        if (channelIndex === -1) return false;
        
        if (!channels[channelIndex].subscribers.includes(userId)) {
            channels[channelIndex].subscribers.push(userId);
            localStorage.setItem('fnx_channels', JSON.stringify(channels));
            return true;
        }
        
        return false;
    }

    unsubscribeChannel(channelId, userId) {
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        const channelIndex = channels.findIndex(c => c.id === channelId);
        
        if (channelIndex === -1) return false;
        
        channels[channelIndex].subscribers = channels[channelIndex].subscribers.filter(id => id !== userId);
        localStorage.setItem('fnx_channels', JSON.stringify(channels));
        return true;
    }

    deleteChannel(channelId) {
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        const filtered = channels.filter(c => c.id !== channelId);
        localStorage.setItem('fnx_channels', JSON.stringify(filtered));
        return true;
    }

    // СООБЩЕНИЯ
    saveMessage(chatId, senderId, text, type = 'text') {
        const messages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
        
        const message = {
            id: 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            chatId: chatId,
            sender: senderId,
            text: text,
            time: new Date().toISOString(),
            type: type,
            read: false,
            edited: false,
            deleted: false
        };

        messages.push(message);
        localStorage.setItem('fnx_messages', JSON.stringify(messages));
        
        return message;
    }

    getMessages(chatId, limit = 100) {
        const messages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
        return messages
            .filter(msg => msg.chatId === chatId && !msg.deleted)
            .sort((a, b) => new Date(a.time) - new Date(b.time))
            .slice(-limit);
    }

    deleteMessage(messageId) {
        const messages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
        const messageIndex = messages.findIndex(msg => msg.id === messageId);
        
        if (messageIndex === -1) return false;
        
        messages[messageIndex].deleted = true;
        messages[messageIndex].text = 'Сообщение удалено';
        localStorage.setItem('fnx_messages', JSON.stringify(messages));
        return true;
    }

    editMessage(messageId, newText) {
        const messages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
        const messageIndex = messages.findIndex(msg => msg.id === messageId);
        
        if (messageIndex === -1) return false;
        
        messages[messageIndex].text = newText;
        messages[messageIndex].edited = true;
        messages[messageIndex].editTime = new Date().toISOString();
        localStorage.setItem('fnx_messages', JSON.stringify(messages));
        return true;
    }

    // ЧАТЫ
    getOrCreateChat(user1Id, user2Id) {
        const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
        
        // Ищем существующий чат
        const existingChat = chats.find(chat => 
            chat.participants && 
            chat.participants.includes(user1Id) && 
            chat.participants.includes(user2Id) &&
            chat.type === 'private'
        );

        if (existingChat) {
            return existingChat;
        }

        // Создаем новый чат
        const user1 = this.findById(user1Id);
        const user2 = this.findById(user2Id);

        if (!user1 || !user2) return null;

        const newChat = {
            id: 'chat_' + Date.now(),
            name: user2.username,
            avatar: user2.avatar,
            type: 'private',
            lastMessage: 'Нет сообщений',
            lastTime: new Date().toISOString(),
            unread: 0,
            participants: [user1Id, user2Id],
            isGroup: false,
            isChannel: false,
            createdAt: new Date().toISOString(),
            settings: {
                notifications: true,
                pinned: false
            }
        };

        chats.push(newChat);
        localStorage.setItem('fnx_chats', JSON.stringify(chats));

        return newChat;
    }

    updateChatLastMessage(chatId, message, time) {
        const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
        const chatIndex = chats.findIndex(chat => chat.id === chatId);
        
        if (chatIndex === -1) return false;
        
        chats[chatIndex].lastMessage = message;
        chats[chatIndex].lastTime = time;
        localStorage.setItem('fnx_chats', JSON.stringify(chats));
        
        return true;
    }

    getChatsForUser(userId) {
        const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        
        const userChats = chats.filter(chat => 
            chat.participants && chat.participants.includes(userId)
        );
        
        const userGroups = groups.filter(group => 
            group.members.includes(userId)
        ).map(group => ({
            id: group.id,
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
        }));
        
        const userChannels = channels.filter(channel => 
            channel.subscribers.includes(userId)
        ).map(channel => ({
            id: channel.id,
            name: channel.name,
            avatar: channel.avatar,
            type: 'channel',
            lastMessage: channel.messages && channel.messages.length > 0 
                ? channel.messages[channel.messages.length - 1].text 
                : 'Нет сообщений',
            lastTime: channel.messages && channel.messages.length > 0 
                ? channel.messages[channel.messages.length - 1].time 
                : channel.createdAt,
            unread: 0,
            participants: channel.subscribers,
            isGroup: false,
            isChannel: true,
            createdAt: channel.createdAt
        }));
        
        return [...userChats, ...userGroups, ...userChannels];
    }

    // АДМИН ФУНКЦИИ
    getSystemStats() {
        const users = this.getAllUsers();
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        const messages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
        const chats = JSON.parse(localStorage.getItem('fnx_chats') || '[]');
        
        const now = new Date();
        const last24h = new Date(now - 24 * 60 * 60 * 1000);
        const lastWeek = new Date(now - 7 * 24 * 60 * 60 * 1000);
        
        const recentMessages = messages.filter(msg => 
            new Date(msg.time) > last24h
        );
        
        const newUsers = users.filter(user => 
            new Date(user.createdAt) > lastWeek
        );
        
        return {
            total: {
                users: users.length,
                groups: groups.length,
                channels: channels.length,
                messages: messages.length,
                chats: chats.length
            },
            recent: {
                messages24h: recentMessages.length,
                newUsersWeek: newUsers.length,
                onlineNow: users.filter(u => u.isOnline).length
            },
            averages: {
                messagesPerUser: users.length > 0 ? (messages.length / users.length).toFixed(1) : 0,
                groupsPerUser: users.length > 0 ? (groups.reduce((sum, g) => sum + g.members.length, 0) / users.length).toFixed(1) : 0
            }
        };
    }

    cleanupOldData(days = 30) {
        const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        
        // Удаляем неактивных пользователей (более 90 дней)
        const users = this.getAllUsers();
        const activeUsers = users.filter(user => 
            user.status !== 'deleted' && 
            (new Date(user.lastSeen) > cutoffDate || user.isOnline)
        );
        
        if (activeUsers.length < users.length) {
            this.saveAllUsers(activeUsers);
        }
        
        // Очищаем старые сообщения (сохраняем только последние 1000 на чат)
        const messages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
        const chats = {};
        messages.forEach(msg => {
            if (!chats[msg.chatId]) chats[msg.chatId] = [];
            chats[msg.chatId].push(msg);
        });
        
        let cleanedMessages = [];
        Object.values(chats).forEach(chatMessages => {
            const sorted = chatMessages.sort((a, b) => new Date(b.time) - new Date(a.time));
            cleanedMessages.push(...sorted.slice(0, 1000));
        });
        
        localStorage.setItem('fnx_messages', JSON.stringify(cleanedMessages));
        
        return {
            deletedUsers: users.length - activeUsers.length,
            deletedMessages: messages.length - cleanedMessages.length
        };
    }

    exportUserData(userId) {
        const user = this.findById(userId);
        if (!user) return null;
        
        const groups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
        const channels = JSON.parse(localStorage.getItem('fnx_channels') || '[]');
        const messages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
        
        return {
            user: {
                ...user,
                password: undefined // Не экспортируем пароль
            },
            userGroups: groups.filter(g => g.members.includes(userId)),
            userChannels: channels.filter(c => c.subscribers.includes(userId)),
            userMessages: messages.filter(m => m.sender === userId),
            exportDate: new Date().toISOString(),
            format: 'FNX Chat Data Export v1.0'
        };
    }

    importUserData(userId, data) {
        if (!data || !data.user) return false;
        
        const user = this.findById(userId);
        if (!user) return false;
        
        // Импортируем группы
        if (data.userGroups) {
            const existingGroups = JSON.parse(localStorage.getItem('fnx_groups') || '[]');
            data.userGroups.forEach(importGroup => {
                const existingGroup = existingGroups.find(g => g.id === importGroup.id);
                if (!existingGroup) {
                    existingGroups.push(importGroup);
                }
            });
            localStorage.setItem('fnx_groups', JSON.stringify(existingGroups));
        }
        
        // Импортируем сообщения
        if (data.userMessages) {
            const existingMessages = JSON.parse(localStorage.getItem('fnx_messages') || '[]');
            data.userMessages.forEach(message => {
                if (!existingMessages.find(m => m.id === message.id)) {
                    existingMessages.push(message);
                }
            });
            localStorage.setItem('fnx_messages', JSON.stringify(existingMessages));
        }
        
        this.updateUser(userId, { 
            lastSync: new Date().toISOString(),
            settings: { ...user.settings, ...(data.user.settings || {}) }
        });
        
        return true;
    }
}

// Глобальный экземпляр базы данных
const userDB = new UserDatabase();