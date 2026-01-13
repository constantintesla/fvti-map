import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Dashboard.css';

function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await axios.get('/api/events');
      setEvents(response.data);
    } catch (error) {
      console.error('Ошибка загрузки событий:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      planned: '#3498db',
      active: '#2ecc71',
      paused: '#f39c12',
      completed: '#95a5a6'
    };
    return colors[status] || '#95a5a6';
  };

  const getStatusName = (status) => {
    const names = {
      planned: 'Запланировано',
      active: 'Активно',
      paused: 'Приостановлено',
      completed: 'Завершено'
    };
    return names[status] || status;
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Tactical Storyline Manager</h1>
        <button onClick={logout} className="logout-btn">Выйти</button>
      </header>

      <div className="dashboard-content">
        <div className="events-header">
          <h2>События</h2>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            + Создать событие
          </button>
        </div>

        <div className="events-grid">
          {events.map(event => (
            <div key={event.id} className="event-card">
              <div className="event-header">
                <h3>{event.name}</h3>
                <span 
                  className="status-badge" 
                  style={{ backgroundColor: getStatusColor(event.status) }}
                >
                  {getStatusName(event.status)}
                </span>
              </div>
              <p className="event-description">{event.description}</p>
              <div className="event-info">
                <div>Начало: {new Date(event.startDate).toLocaleString('ru-RU')}</div>
                <div>Команд: {event.teams?.length || 0}</div>
                <div>Заданий: {event.storyBlocks?.length || 0}</div>
              </div>
              <div className="event-actions">
                <button 
                  onClick={() => navigate(`/events/${event.id}/edit`)}
                  className="btn-secondary"
                >
                  Редактировать
                </button>
                <button 
                  onClick={() => navigate(`/events/${event.id}/storyline`)}
                  className="btn-secondary"
                >
                  Сюжет
                </button>
                <button 
                  onClick={() => navigate(`/events/${event.id}/live`)}
                  className="btn-primary"
                >
                  Карта
                </button>
              </div>
            </div>
          ))}
        </div>

        {events.length === 0 && (
          <div className="empty-state">
            <p>Нет созданных событий</p>
            <button onClick={() => setShowCreateModal(true)} className="btn-primary">
              Создать первое событие
            </button>
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateEventModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            loadEvents();
          }}
        />
      )}
    </div>
  );
}

function CreateEventModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    mapCenterLat: '55.7558',
    mapCenterLng: '37.6173',
    mapZoom: 13
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/events', formData);
      onSuccess();
    } catch (error) {
      console.error('Ошибка создания события:', error);
      alert('Ошибка создания события');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Создать событие</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Название:</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Описание:</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Дата начала:</label>
            <input
              type="datetime-local"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Центр карты (широта):</label>
            <input
              type="number"
              step="0.000001"
              value={formData.mapCenterLat}
              onChange={(e) => setFormData({ ...formData, mapCenterLat: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Центр карты (долгота):</label>
            <input
              type="number"
              step="0.000001"
              value={formData.mapCenterLng}
              onChange={(e) => setFormData({ ...formData, mapCenterLng: e.target.value })}
              required
            />
          </div>
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Отмена
            </button>
            <button type="submit" className="btn-primary">
              Создать
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Dashboard;
