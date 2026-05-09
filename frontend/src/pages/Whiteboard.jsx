import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import api from '../services/api.js';

const WHITEBOARD_SERVER = 'http://localhost:5000';

const Whiteboard = () => {
  const { roomId: routeRoomId } = useParams();
  const roomId = routeRoomId || 'global-whiteboard';
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [canvasBg, setCanvasBg] = useState('#ffffff');
  const [eraserMode, setEraserMode] = useState(false);
  const [status, setStatus] = useState('Ready to draw');
  const [participants, setParticipants] = useState([]);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const displayName = user?.name || 'Anonymous';

  const updateStatus = (message) => {
    setStatus(message);
    window.setTimeout(() => setStatus('Ready to draw'), 2800);
  };

  const loadBoardFromServer = async () => {
    if (!routeRoomId) return;
    try {
      const response = await api.get(`/whiteboards/${roomId}`);
      if (response.data?.paths?.length && canvasRef.current?.loadPaths) {
        await canvasRef.current.loadPaths(response.data.paths);
        updateStatus('Group board loaded');
      }
    } catch (error) {
      if (error.response?.status !== 404) {
        console.error(error);
        updateStatus('Failed to load group board');
      }
    }
  };

  useEffect(() => {
    const socket = io(WHITEBOARD_SERVER);
    socketRef.current = socket;

    socket.emit('join-whiteboard', { whiteboardId: roomId, user: { name: displayName } });

    socket.on('whiteboard-stroke', async (payload) => {
      if (!canvasRef.current || !payload?.stroke) return;
      await canvasRef.current.loadPaths([payload.stroke]);
      updateStatus('Collaborator added a stroke');
    });

    socket.on('whiteboard-clear', () => {
      if (!canvasRef.current) return;
      canvasRef.current.clearCanvas();
      updateStatus('Collaborator cleared the board');
    });

    socket.on('whiteboard-participants', (list) => {
      setParticipants(list);
    });

    return () => {
      socket.emit('leave-whiteboard', roomId);
      socket.disconnect();
    };
  }, [displayName, roomId]);

  useEffect(() => {
    loadBoardFromServer();
  }, [routeRoomId]);

  const broadcastStroke = (stroke) => {
    if (!socketRef.current) return;
    socketRef.current.emit('whiteboard-stroke', { whiteboardId: roomId, stroke });
  };

  const clearCanvas = () => {
    canvasRef.current?.clearCanvas();
    socketRef.current?.emit('whiteboard-clear', { whiteboardId: roomId });
    updateStatus('Canvas cleared');
  };

  const handleStroke = (stroke) => {
    if (!stroke) return;
    broadcastStroke(stroke);
    updateStatus('Stroke synced');
  };

  const toggleEraser = () => {
    if (!canvasRef.current) return;
    const nextMode = !eraserMode;
    setEraserMode(nextMode);
    if (nextMode && canvasRef.current.eraseMode) {
      canvasRef.current.eraseMode(true);
    } else if (!nextMode && canvasRef.current.eraseMode) {
      canvasRef.current.eraseMode(false);
    }
    updateStatus(nextMode ? 'Eraser mode enabled' : 'Pencil mode enabled');
  };

  const undo = () => {
    canvasRef.current?.undo();
    updateStatus('Undo applied');
  };

  const redo = () => {
    canvasRef.current?.redo();
    updateStatus('Redo applied');
  };

  const saveBoardToServer = async (paths) => {
    try {
      await api.put(`/whiteboards/${roomId}`, { paths });
      updateStatus('Board saved to group history');
    } catch (error) {
      console.error(error);
      updateStatus('Failed to save group board');
    }
  };

  const saveBoard = async () => {
    if (!canvasRef.current) return;
    const paths = await canvasRef.current.exportPaths();
    if (routeRoomId) {
      await saveBoardToServer(paths);
      return;
    }
    localStorage.setItem('studyconnect-whiteboard', JSON.stringify(paths));
    updateStatus('Whiteboard saved to browser');
  };

  const loadBoard = async () => {
    if (routeRoomId) {
      await loadBoardFromServer();
      return;
    }
    const saved = localStorage.getItem('studyconnect-whiteboard');
    if (!saved) {
      updateStatus('No saved board found');
      return;
    }
    const paths = JSON.parse(saved);
    if (canvasRef.current?.loadPaths) {
      await canvasRef.current.loadPaths(paths);
      updateStatus('Whiteboard loaded from browser');
    }
  };

  const exportAsImage = async () => {
    if (!canvasRef.current) return;
    const dataUrl = await canvasRef.current.exportImage('png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'studyconnect-whiteboard.png';
    link.click();
    updateStatus('PNG exported');
  };

  const downloadJson = async () => {
    if (!canvasRef.current) return;
    const paths = await canvasRef.current.exportPaths();
    const blob = new Blob([JSON.stringify(paths, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'studyconnect-whiteboard.json';
    link.click();
    URL.revokeObjectURL(url);
    updateStatus('Board JSON downloaded');
  };

  const importJson = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const paths = JSON.parse(text);
    if (canvasRef.current?.loadPaths) {
      await canvasRef.current.loadPaths(paths);
      updateStatus('Board imported from file');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Interactive Whiteboard</h1>
              <p className="text-sm text-gray-500 mt-1">Shared room: <span className="font-semibold text-gray-700">{roomId}</span></p>
              <p className="text-sm text-gray-500 mt-1">Draw together in real time with other users in the same room.</p>
              {participants.length > 0 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-600">
                  <span className="font-semibold text-gray-700">Participants:</span>
                  {participants.map((participant) => (
                    <span key={participant.id} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                      {participant.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="flex flex-col text-sm text-gray-700">
                Pen color
                <input
                  type="color"
                  value={strokeColor}
                  onChange={(e) => setStrokeColor(e.target.value)}
                  className="mt-2 h-10 w-full rounded-lg border border-gray-200"
                />
              </label>
              <label className="flex flex-col text-sm text-gray-700">
                Stroke width
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  className="mt-2 w-full"
                />
                <span className="text-xs text-gray-500 mt-1">{strokeWidth}px</span>
              </label>
              <label className="flex flex-col text-sm text-gray-700">
                Canvas color
                <input
                  type="color"
                  value={canvasBg}
                  onChange={(e) => setCanvasBg(e.target.value)}
                  className="mt-2 h-10 w-full rounded-lg border border-gray-200"
                />
              </label>
              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={toggleEraser}
                  className={`w-full px-4 py-2 rounded-lg transition ${eraserMode ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {eraserMode ? 'Eraser On' : 'Pencil'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-3 mb-6 sm:grid-cols-2 lg:grid-cols-4">
            <button
              onClick={undo}
              className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition"
            >
              Undo
            </button>
            <button
              onClick={redo}
              className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition"
            >
              Redo
            </button>
            <button
              onClick={clearCanvas}
              className="px-4 py-3 bg-red-100 hover:bg-red-200 text-red-700 rounded-xl transition"
            >
              Clear
            </button>
            <button
              onClick={exportAsImage}
              className="px-4 py-3 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-xl transition"
            >
              Export PNG
            </button>
            <button
              onClick={saveBoard}
              className="px-4 py-3 bg-green-100 hover:bg-green-200 text-green-700 rounded-xl transition"
            >
              Save board
            </button>
            <button
              onClick={loadBoard}
              className="px-4 py-3 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-xl transition"
            >
              Load saved board
            </button>
            <button
              onClick={downloadJson}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
            >
              Download JSON
            </button>
            <label className="flex items-center justify-center px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer transition">
              Import JSON
              <input
                type="file"
                accept="application/json"
                onChange={importJson}
                className="hidden"
              />
            </label>
          </div>

          <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
            <ReactSketchCanvas
              ref={canvasRef}
              strokeWidth={strokeWidth}
              strokeColor={eraserMode ? canvasBg : strokeColor}
              canvasColor={canvasBg}
              height="600px"
              width="100%"
              withTimestamp={true}
              onStroke={handleStroke}
            />
          </div>

          <div className="mt-4 flex flex-col gap-2 text-sm text-gray-600">
            <p>{status}</p>
            <p className="text-xs text-gray-400">Tip: Save often and export your board as PNG when you're done.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Whiteboard;