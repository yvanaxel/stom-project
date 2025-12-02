import React, { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Send, Paperclip, User } from 'react-feather';

const MessagePanel = () => {
  const { currentUser } = useAuth();
  const { messages, conversations, sendMessage, fetchMessages, fetchConversations } = useMessage();
  const { branches } = useBranch();
  const [newMessage, setNewMessage] = useState('');
  const [selectedConversation, setSelectedConversation] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim() && selectedConversation) {
      sendMessage({
        conversationId: selectedConversation.id,
        content: newMessage,
        sender: currentUser._id,
        senderName: currentUser.name,
        senderBranch: currentUser.branch
      });
      setNewMessage('');
    }
  };

  const selectConversation = (conversation) => {
    setSelectedConversation(conversation);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getBranchName = (branchId) => {
    const branch = branches.find(b => b._id === branchId);
    return branch ? branch.name : branchId;
  };

  return (
    <div className="message-panel">
      <div className="conversations-sidebar">
        <div className="conversations-header">
          <h3>Conversations</h3>
        </div>
        <div className="conversation-list">
          {conversations.map((conversation) => (
            <div 
              key={conversation.id}
              className={`conversation-item ${selectedConversation?.id === conversation.id ? 'active' : ''}`}
              onClick={() => selectConversation(conversation)}
            >
              <div className="conversation-avatar">
                {conversation.type === 'direct' ? (
                  <User size={24} />
                ) : (
                  <div className="branch-avatar">
                    {conversation.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="conversation-info">
                <h4>{conversation.name}</h4>
                <p>{conversation.lastMessage || 'Start a conversation'}</p>
              </div>
              {conversation.unreadCount > 0 && (
                <div className="unread-badge">{conversation.unreadCount}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="messages-container">
        {selectedConversation ? (
          <>
            <div className="messages-header">
              <h3>{selectedConversation.name}</h3>
            </div>
            
            <div className="messages-list">
              {messages.length === 0 ? (
                <div className="no-messages">
                  <p>No messages yet. Start a conversation!</p>
                </div>
              ) : (
                messages.map((message) => (
                  <div 
                    key={message._id}
                    className={`message-item ${message.sender === currentUser._id ? 'sent' : 'received'}`}
                  >
                    <div className="message-content">
                      <div className="message-header">
                        <span className="sender-name">
                          {message.sender === currentUser._id ? 'You' : message.senderName}
                        </span>
                        <span className="sender-branch">
                          {message.senderBranch}
                        </span>
                      </div>
                      <p>{message.content}</p>
                      <span className="message-time">{formatTime(message.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>
            
            <form className="message-input-form" onSubmit={handleSendMessage}>
              <div className="message-input-container">
                <button type="button" className="attachment-btn">
                  <Paperclip size={20} />
                </button>
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="message-input"
                />
                <button 
                  type="submit" 
                  className="send-btn"
                  disabled={!newMessage.trim()}
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="no-conversation-selected">
            <p>Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagePanel;