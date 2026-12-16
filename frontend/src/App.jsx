import { useState, useEffect, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  useNodesState,
  useReactFlow,
  ReactFlowProvider,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { API_URL } from './themes';
import NoteCard from './components/NoteCard';
import Sidebar from './components/Sidebar';
import BottomControls from './components/BottomControls';

const nodeTypes = { noteCard: NoteCard };

function CanvasBoard() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [boardBg, setBoardBg] = useState('#fdf8fa');
  const [dotColor, setDotColor] = useState('#f9a8d4');
  const { screenToFlowPosition } = useReactFlow();

  const deleteNote = useCallback((id) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    fetch(API_URL + '/' + id, { method: 'DELETE' });
  }, [setNodes]);

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((savedNodes) =>
        setNodes(
          savedNodes.map((n) => ({
            ...n,
            data: {
              rawContent: n.data.text,
              width: n.data.width,
              height: n.data.height,
              onDelete: deleteNote,
            },
          }))
        )
      );
  }, [setNodes, deleteNote]);

  const createNoteAt = (x, y) => {
    const newId = String(Date.now());
    const initialPayload = JSON.stringify({
      text: '',
      customBg: '#ffffff',
      borderColor: '#e2e8f0',
      shape: 'rounded',
      isHeadline: false,
      fontIdx: 0,
      textColor: '#1e293b',
    });

    const newNode = {
      id: newId,
      type: 'noteCard',
      position: { x, y },
      data: { rawContent: initialPayload, width: 200, height: 80, onDelete: deleteNote },
    };

    setNodes((nds) => [...nds, newNode]);

    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: newId, content: initialPayload, x, y, width: 200, height: 80 }),
    });
  };

  const handleSidebarClick = () => {
    const pos = screenToFlowPosition({
      x: window.innerWidth / 2 - 100,
      y: window.innerHeight / 2 - 50,
    });
    createNoteAt(Math.round(pos.x), Math.round(pos.y));
  };

  const handleDropOnCanvas = (e) => {
    e.preventDefault();
    if (e.dataTransfer.getData('application/reactflow') === 'noteCard') {
      const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      createNoteAt(Math.round(pos.x), Math.round(pos.y));
    }
  };

  const onNodeDragStop = useCallback((event, node) => {
    fetch(API_URL + '/' + node.id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        x: Math.round(node.position.x),
        y: Math.round(node.position.y),
      }),
    });
  }, []);

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', background: boardBg }}>
      <Sidebar onAddNoteClick={handleSidebarClick} />

      <div
        style={{ flex: 1, height: '100%', position: 'relative' }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDropOnCanvas}
      >
        <ReactFlow
          nodes={nodes}
          onNodesChange={onNodesChange}
          onNodeDragStop={onNodeDragStop}
          onMove={(_, viewport) => setZoomPercent(Math.round(viewport.zoom * 100))}
          nodesConnectable={false}
          nodeTypes={nodeTypes}
          deleteKeyCode={null}
          style={{ backgroundColor: boardBg }}
        >
          <Background variant="dots" gap={20} size={1.2} color={dotColor} />
          <BottomControls
            zoomPercent={zoomPercent}
            boardBg={boardBg}
            setBoardBg={setBoardBg}
            setDotColor={setDotColor}
          />
        </ReactFlow>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <CanvasBoard />
    </ReactFlowProvider>
  );
}
