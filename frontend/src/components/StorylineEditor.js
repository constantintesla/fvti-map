import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';
import axios from 'axios';
import './StorylineEditor.css';

function StorylineEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blocks, setBlocks] = useState([]);
  const [connections, setConnections] = useState([]);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoryline();
  }, [id]);

  useEffect(() => {
    // Преобразуем блоки в ноды для ReactFlow
    const flowNodes = blocks.map(block => ({
      id: block.id.toString(),
      type: 'default',
      position: { x: block.positionX || Math.random() * 500, y: block.positionY || Math.random() * 500 },
      data: { label: block.name, ...block }
    }));
    setNodes(flowNodes);

    // Преобразуем связи в рёбра
    const flowEdges = connections.map(conn => ({
      id: conn.id.toString(),
      source: conn.fromBlockId.toString(),
      target: conn.toBlockId.toString(),
      label: conn.label || '',
      markerEnd: { type: MarkerType.ArrowClosed }
    }));
    setEdges(flowEdges);
  }, [blocks, connections]);

  const loadStoryline = async () => {
    try {
      const blocksResponse = await axios.get(`/api/storyline/blocks/${id}`);
      setBlocks(blocksResponse.data);

      // Загружаем связи отдельно
      const connectionsData = [];
      blocksResponse.data.forEach(block => {
        if (block.outgoingConnections) {
          connectionsData.push(...block.outgoingConnections);
        }
      });
      setConnections(connectionsData);
    } catch (error) {
      console.error('Ошибка загрузки сюжета:', error);
    } finally {
      setLoading(false);
    }
  };

  const onConnect = useCallback(async (params) => {
    try {
      const response = await axios.post('/api/storyline/connections', {
        fromBlockId: parseInt(params.source),
        toBlockId: parseInt(params.target)
      });
      setConnections([...connections, response.data]);
      setEdges(eds => addEdge(params, eds));
    } catch (error) {
      console.error('Ошибка создания связи:', error);
    }
  }, [connections]);

  const onNodeClick = (event, node) => {
    setSelectedNode(node.data);
  };

  const handleCreateBlock = async () => {
    const name = prompt('Название блока:');
    if (!name) return;

    try {
      const response = await axios.post('/api/storyline/blocks', {
        eventId: parseInt(id),
        name,
        type: 'arrival',
        lat: 0,
        lng: 0,
        radius: 50
      });
      await loadStoryline();
    } catch (error) {
      console.error('Ошибка создания блока:', error);
    }
  };

  const handleUpdateBlock = async (blockId, updates) => {
    try {
      await axios.put(`/api/storyline/blocks/${blockId}`, updates);
      await loadStoryline();
      setSelectedNode(null);
    } catch (error) {
      console.error('Ошибка обновления блока:', error);
    }
  };

  const handleDeleteBlock = async (blockId) => {
    if (!confirm('Удалить этот блок?')) return;

    try {
      await axios.delete(`/api/storyline/blocks/${blockId}`);
      await loadStoryline();
      setSelectedNode(null);
    } catch (error) {
      console.error('Ошибка удаления блока:', error);
    }
  };

  if (loading) {
    return <div className="loading">Загрузка...</div>;
  }

  return (
    <div className="storyline-editor">
      <header className="editor-header">
        <button onClick={() => navigate(`/events/${id}/edit`)} className="back-btn">
          ← Назад
        </button>
        <h1>Редактор сюжета</h1>
        <button onClick={handleCreateBlock} className="btn-primary">
          + Добавить блок
        </button>
      </header>

      <div className="editor-content">
        <div className="flow-container">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            fitView
          >
            <Controls />
            <MiniMap />
            <Background variant="dots" gap={12} size={1} />
          </ReactFlow>
        </div>

        {selectedNode && (
          <div className="sidebar">
            <BlockEditor
              block={selectedNode}
              onSave={handleUpdateBlock}
              onDelete={handleDeleteBlock}
              onClose={() => setSelectedNode(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function BlockEditor({ block, onSave, onDelete, onClose }) {
  const [formData, setFormData] = useState({
    name: block.name || '',
    description: block.description || '',
    instructions: block.instructions || '',
    type: block.type || 'arrival',
    lat: block.lat || 0,
    lng: block.lng || 0,
    radius: block.radius || 50,
    code: block.code || '',
    waitTime: block.waitTime || 0
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(block.id, formData);
  };

  return (
    <div className="block-editor">
      <div className="block-editor-header">
        <h2>Редактирование блока</h2>
        <button onClick={onClose} className="close-btn">×</button>
      </div>

      <form onSubmit={handleSubmit} className="block-form">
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
          <label>Тип:</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          >
            <option value="arrival">Достижение точки</option>
            <option value="wait">Ожидание</option>
            <option value="code">Ввод кода</option>
            <option value="photo">Фотоподтверждение</option>
            <option value="qr">QR-код</option>
            <option value="choice">Выбор</option>
          </select>
        </div>

        <div className="form-group">
          <label>Описание:</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>Инструкции:</label>
          <textarea
            value={formData.instructions}
            onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label>Широта:</label>
          <input
            type="number"
            step="0.000001"
            value={formData.lat}
            onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) })}
          />
        </div>

        <div className="form-group">
          <label>Долгота:</label>
          <input
            type="number"
            step="0.000001"
            value={formData.lng}
            onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) })}
          />
        </div>

        <div className="form-group">
          <label>Радиус (м):</label>
          <input
            type="number"
            value={formData.radius}
            onChange={(e) => setFormData({ ...formData, radius: parseInt(e.target.value) })}
          />
        </div>

        {formData.type === 'code' && (
          <div className="form-group">
            <label>Код:</label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            />
          </div>
        )}

        {formData.type === 'wait' && (
          <div className="form-group">
            <label>Время ожидания (мин):</label>
            <input
              type="number"
              value={formData.waitTime}
              onChange={(e) => setFormData({ ...formData, waitTime: parseInt(e.target.value) })}
            />
          </div>
        )}

        <div className="form-actions">
          <button type="submit" className="btn-primary">Сохранить</button>
          <button type="button" onClick={() => onDelete(block.id)} className="btn-danger">
            Удалить
          </button>
        </div>
      </form>
    </div>
  );
}

export default StorylineEditor;
