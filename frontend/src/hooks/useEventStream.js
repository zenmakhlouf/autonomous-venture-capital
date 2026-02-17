import { useEffect, useRef, useState } from "react";

const STREAM_URL = "ws://localhost:8000/stream";

const useEventStream = (maxEvents = 50) => {
  const [events, setEvents] = useState([]);
  const [connected, setConnected] = useState(false);
  const reconnectTimeout = useRef(null);
  const websocketRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const cleanupReconnect = () => {
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
        reconnectTimeout.current = null;
      }
    };

    const closeSocket = () => {
      cleanupReconnect();
      if (websocketRef.current) {
        websocketRef.current.close();
        websocketRef.current = null;
      }
    };

    const connect = () => {
      if (cancelled) return;
      closeSocket();
      const socket = new WebSocket(STREAM_URL);
      websocketRef.current = socket;

      socket.onopen = () => {
        if (!cancelled) {
          setConnected(true);
        }
      };

      socket.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          setEvents((prev) => [parsed, ...prev].slice(0, maxEvents));
        } catch (err) {
          console.warn("Failed to parse event payload", err);
        }
      };

      socket.onerror = () => {
        socket.close();
      };

      socket.onclose = () => {
        if (cancelled) return;
        setConnected(false);
        cleanupReconnect();
        reconnectTimeout.current = setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      cancelled = true;
      cleanupReconnect();
      closeSocket();
    };
  }, [maxEvents]);

  return { events, connected };
};

export default useEventStream;
