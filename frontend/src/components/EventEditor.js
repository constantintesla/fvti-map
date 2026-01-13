import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import axios from 'axios';
import './EventEditor.css';

function EventEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvent();
    loadTeams();
  }, [id]);

  const loadEvent = async () => {
    try {
      const response = await axios.get(`/api/events/${id}`);
      setEvent(response.data);
    } catch (error) {
      console.error('Ошибка загрузки события:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTeams = async () => {
    try {
      const response = await axios.get(`/api/teams?eventId=${id}`);
      setTeams(response.data);
    } catch (error) {
      console.error('Ошибка загрузки команд:', error);
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  if (!event) {
    return <div>Событие не найдено</div>;
  }

  const center = [parseFloat(event.mapCenterLat), parseFloat(event.mapCenterLng)];

  return (
    <div className="event-editor">
      <header className="editor-header">
        <button onClick={() => navigate('/dashboard')} className="back-btn">
          ← Назад
        </button>
        <h1>{event.name}</h1>
        <div className="header-actions">
          <button 
            onClick={() => navigate(`/events/${id}/storyline`)}
            className="btn-primary"
          >
            Редактор сюжета
          </button>
          <button 
            onClick={() => navigate(`/events/${id}/live`)}
            className="btn-primary"
          >
            Живая карта
          </button>
        </div>
      </header>

      <div className="editor-content">
        <div className="map-container">
          <MapContainer
            center={center}
            zoom={event.mapCenterZoom || 13}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            
            {teams.map(team => (
              team.currentLat && team.currentLng && (
                <Marker
                  key={team.id}
                  position={[parseFloat(team.currentLat), parseFloat(team.currentLng)]}
                >
                  <Popup>
                    <strong>{team.name}</strong>
                    <br />
                    Статус: {team.status}
                  </Popup>
                </Marker>
              )
            ))}
          </MapContainer>
        </div>

        <div className="sidebar">
          <div className="sidebar-section">
            <h2>Команды</h2>
            <div className="teams-list">
              {teams.map(team => (
                <div key={team.id} className="team-item">
                  <h3>{team.name}</h3>
                  <p>Статус: {team.status}</p>
                  <p>Участников: {team.players?.length || 0}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventEditor;
