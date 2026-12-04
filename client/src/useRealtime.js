import { useEffect } from 'react';
import { io } from 'socket.io-client';

const URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api$/, '');

export default function useRealtime(onChange) {
  useEffect(() => {
    const socket = io(URL, { auth: { token: localStorage.getItem('token') } });
    socket.on('help:changed', onChange);
    return () => socket.disconnect();
  }, [onChange]);
}