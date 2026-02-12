// ============================================
// ПАТЧ: Уведомления и реакции
// ============================================
// Этот файл содержит изменения для добавления:
// 1. Управление уведомлениями для каждого чата
// 2. Ограничение - одна реакция на сообщение от пользователя
//
// ИСПОЛЬЗОВАНИЕ:
// Скопируйте и вставьте эти функции в ваш app.js
// или замените существующие функции этими версиями
// ============================================

// ФУНКЦИЯ 1: Обновленная toggleReaction (одна реакция на сообщение)
// Заменяет существующую функцию toggleReaction
function toggleReaction(messageId, emoji) {
    const message = currentChat.messages.find(m => m.id === messageId);
    if (!message) return;
    
    message.reactions = message.reactions || [];
    
    // Находим существующую реакцию текущего пользователя на это сообщение
    const existingReactionIndex = message.reactions.findIndex(r => r.user === currentUser.username && r.emoji === emoji);
    
    if (existingReactionIndex !== -1) {
        // Если пользователь нажал на ту же реакцию - убираем её
        message.reactions.splice(existingReactionIndex, 1);
    } else {
        // Удаляем все предыдущие реакции этого пользователя (только одна реакция разрешена)
        message.reactions = message.reactions.filter(r => r.user !== currentUser.username);
        
        // Добавляем новую реакцию
        message.reactions.push({
            emoji: emoji,
            user: currentUser.username
        });
    }
    
    saveChats();
    renderMessages();
    
    broadcastToGroup(currentChat.id, {
        type: 'reaction',
        messageId: messageId,
        emoji: emoji,
        user: currentUser.username,
        action: existingReactionIndex !== -1 ? 'remove' : 'add'
    });
}

// ФУНКЦИЯ 2: Обновленная showNotification (с проверкой настроек чата)
// Заменяет существующую функцию showNotification
function showNotification(message, chatId = null) {
    // Проверяем настройки уведомлений для конкретного чата
    if (chatId) {
        const chat = chats.find(c => c.id === chatId);
        if (chat && chat.notificationsEnabled === false) {
            // Уведомления отключены для этого чата
            return;
        }
    }
    
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('P2P Мессенджер', {
            body: message,
            icon: '/icon-192.png'
        });
    }
}

// ФУНКЦИЯ 3: Новая функция toggleChatNotifications
// Добавьте эту функцию после saveChatSettings
function toggleChatNotifications() {
    if (!currentChat) return;
    
    const toggle = document.getElementById('chatNotificationsToggle');
    if (toggle) {
        currentChat.notificationsEnabled = toggle.checked;
        saveChats();
        
        // Показываем уведомление о изменении
        const status = toggle.checked ? 'включены' : 'отключены';
        showSystemMessage(`Уведомления для "${currentChat.name}" ${status}`);
    }
}

// ============================================
// ИЗМЕНЕНИЯ В СУЩЕСТВУЮЩИХ ВЫЗОВАХ
// ============================================
// В функции receiveMessage измените:
// showNotification(`${data.from}: ${messageText}`);
// НА:
// showNotification(`${data.from}: ${messageText}`, chat.id);

// В функции receiveBroadcastMessage измените:
// showNotification(`${data.from} в ${chat.name}: ${data.message.text}`);
// НА:
// showNotification(`${data.from} в ${chat.name}: ${data.message.text}`, chat.id);

// ============================================
// ИЗМЕНЕНИЯ В openChatSettings
// ============================================
// В функции openChatSettings добавьте после первого блока html:
/*
    // Убедимся, что у чата есть настройка уведомлений (по умолчанию включены)
    if (currentChat.notificationsEnabled === undefined) {
        currentChat.notificationsEnabled = true;
    }
    
    let html = `
        <div class="form-group">
            <label>Название ${currentChat.type === 'group' ? 'группы' : currentChat.type === 'channel' ? 'канала' : 'чата'}</label>
            <input type="text" id="chatNameEdit" value="${currentChat.name}" ${!isAdmin ? 'disabled' : ''}>
        </div>
        
        <div class="form-group" style="display: flex; align-items: center; justify-content: space-between;">
            <label style="margin: 0;">Уведомления</label>
            <label class="toggle-switch">
                <input type="checkbox" id="chatNotificationsToggle" ${currentChat.notificationsEnabled ? 'checked' : ''} onchange="toggleChatNotifications()">
                <span class="toggle-slider"></span>
            </label>
        </div>
    `;
*/
