import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle } from 'react-leaflet';
import { Icon } from 'leaflet';
import io from 'socket.io-client';
import axios from 'axios';
import './LiveMap.css';

function LiveMap() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [teams, setTeams] = useState([]);
  const [teamLocations, setTeamLocations] = useState({});
  const [teamTracks, setTeamTracks] = useState({});
  const socketRef = useRef(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvent();
    loadTeams();
    connectWebSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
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
      const teamsData = response.data;
      setTeams(teamsData);

      // Загружаем историю локаций для каждой команды
      const locations = {};
      const tracks = {};
      
      for (const team of teamsData) {
        if (team.locations && team.locations.length > 0) {
          locations[team.id] = {
            lat: parseFloat(team.currentLat || team.locations[0].lat),
            lng: parseFloat(team.currentLng || team.locations[0].lng)
          };
          tracks[team.id] = team.locations
            .reverse()
            .map(loc => [parseFloat(loc.lat), parseFloat(loc.lng)]);
        }
      }
      
      setTeamLocations(locations);
      setTeamTracks(tracks);
    } catch (error) {
      console.error('Ошибка загрузки команд:', error);
    }
  };

  const connectWebSocket = () => {
    socketRef.current = io('http://localhost:3001');
    
    socketRef.current.on('connect', () => {
      console.log('Подключено к WebSocket');
      socketRef.current.emit('join-event', id);
    });

    socketRef.current.on('team-location', (data) => {
      setTeamLocations(prev => ({
        ...prev,
        [data.teamId]: { lat: data.lat, lng: data.lng }
      }));

      // Обновляем трек
      setTeamTracks(prev => {
        const existingTrack = prev[data.teamId] || [];
        return {
          ...prev,
          [data.teamId]: [...existingTrack, [data.lat, data.lng]]
        };
      });
    });

    socketRef.current.on('task-update', (data) => {
      console.log('Обновление задания:', data);
      loadTeams(); // Перезагружаем данные команд
    });
  };

  const getTeamColor = (teamId) => {
    const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c'];
    return colors[teamId % colors.length];
  };

  if (loading || !event) {
    return <div className="loading">Загрузка...</div>;
  }

  const center = [parseFloat(event.mapCenterLat), parseFloat(event.mapCenterLng)];

  // Создаем кастомные иконки для команд
  const createTeamIcon = (color) => {
    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="14" fill="${color}" stroke="white" stroke-width="2"/>
          <circle cx="16" cy="16" r="6" fill="white"/>
        </svg>
      `)}`,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
  };

  return (
    <div className="live-map">
      <header className="map-header">
        <button onClick={() => navigate(`/events/${id}/edit`)} className="back-btn">
          ← Назад
        </button>
        <h1>{event.name} - Живая карта</h1>
        <div className="status-indicator">
          <span className="status-dot"></span>
          Подключено
        </div>
      </header>

      <div className="map-wrapper">
        <MapContainer
          center={center}
          zoom={event.mapCenterZoom || 13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          {teams.map(team => {
            const location = teamLocations[team.id];
            const track = teamTracks[team.id];
            const color = getTeamColor(team.id);

            if (!location) return null;

            return (
              <React.Fragment key={team.id}>
                {/* Трек команды */}
                {track && track.length > 1 && (
                  <Polyline
                    positions={track}
                    color={color}
                    weight={3}
                    opacity={0.6}
                  />
                )}

                {/* Текущая позиция */}
                <Marker
                  position={[location.lat, location.lng]}
                  icon={createTeamIcon(color)}
                >
                  <Popup>
                    <strong>{team.name}</strong>
                    <br />
                    Статус: {team.status}
                    <br />
                    Участников: {team.players?.length || 0}
                    {team.currentBlockId && (
                      <>
                        <br />
                        Текущее задание: {team.currentBlockId}
                      </>
                    )}
                  </Popup>
                </Marker>
              </React.Fragment>
            );
          })}
        </MapContainer>

        <div className="teams-sidebar">
          <h2>Команды</h2>
          <div className="teams-list">
            {teams.map(team => {
              const location = teamLocations[team.id];
              const color = getTeamColor(team.id);

              return (
                <div key={team.id} className="team-card" style={{ borderLeftColor: color }}>
                  <div className="team-header">
                    <h3>{team.name}</h3>
                    <span className="team-status">{team.status}</span>
                  </div>
                  {location && (
                    <div className="team-location">
                      📍 {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                    </div>
                  )}
                  <div className="team-info">
                    <div>Участников: {team.players?.length || 0}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LiveMap;
