"use client";

import {useEffect, useRef, useState} from "react";
import * as rrweb from "rrweb";
import {eventWithTime} from "@rrweb/types";
import Link from "next/link";

// Import rrweb styles
import "rrweb/dist/rrweb.css";

export default function ReplayPage() {
  const [events, setEvents] = useState<eventWithTime[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [skipInactive, setSkipInactive] = useState(true);
  const [showDebug, setShowDebug] = useState(false);
  const [eventLogs, setEventLogs] = useState<string[]>([]);
  const replayerRef = useRef<rrweb.Replayer | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  // Safe destroy function
  const safeDestroy = () => {
    if (replayerRef.current) {
      try {
        replayerRef.current.destroy();
      } catch (error) {
        console.warn('Error destroying replayer:', error);
      }
      replayerRef.current = null;
    }

    if (cleanupRef.current) {
      try {
        cleanupRef.current();
      } catch (error) {
        console.warn('Error during cleanup:', error);
      }
      cleanupRef.current = null;
    }
  };

  // Function to handle playing/pausing
  const togglePlayback = () => {
    if (!replayerRef.current) return;

    if (isPlaying) {
      replayerRef.current.pause();
    } else {
      replayerRef.current.play();
    }

    setIsPlaying(!isPlaying);
  };

  // Play from a specific time (in ms)
  const playFromTime = (timeMs: number) => {
    if (!replayerRef.current) return;
    replayerRef.current.play(timeMs);
    setIsPlaying(true);
  };

  // Pause at a specific time (in ms)
  const pauseAtTime = (timeMs: number) => {
    if (!replayerRef.current) return;
    replayerRef.current.pause(timeMs);
    setIsPlaying(false);
  };

  // Change playback speed
  const changeSpeed = (newSpeed: number) => {
    if (!replayerRef.current) return;
    setSpeed(newSpeed);
    // We need to recreate the replayer with the new speed
    const currentTime = replayerRef.current.getCurrentTime();
    const wasPlaying = isPlaying;

    // Safely destroy current replayer
    safeDestroy();

    // Create new replayer with updated speed
    initReplayer(newSpeed, skipInactive, showDebug);

    // Restore position and play state
    if (replayerRef.current) {
      replayerRef.current.pause(currentTime);
      if (wasPlaying) {
        replayerRef.current.play();
      }
    }
  };

  // Toggle skip inactive periods
  const toggleSkipInactive = () => {
    const newSkipInactive = !skipInactive;
    setSkipInactive(newSkipInactive);

    // We need to recreate the replayer with the new setting
    if (replayerRef.current) {
      const currentTime = replayerRef.current.getCurrentTime();
      const wasPlaying = isPlaying;

      // Safely destroy current replayer
      safeDestroy();

      // Create new replayer with updated settings
      initReplayer(speed, newSkipInactive, showDebug);

      // Restore position and play state
      if (replayerRef.current) {
        replayerRef.current.pause(currentTime);
        if (wasPlaying) {
          replayerRef.current.play();
        }
      }
    }
  };

  // Toggle debug information
  const toggleDebug = () => {
    const newShowDebug = !showDebug;
    setShowDebug(newShowDebug);

    // We need to recreate the replayer with the new setting
    if (replayerRef.current) {
      const currentTime = replayerRef.current.getCurrentTime();
      const wasPlaying = isPlaying;

      // Safely destroy current replayer
      safeDestroy();

      // Create new replayer with updated settings
      initReplayer(speed, skipInactive, newShowDebug);

      // Restore position and play state
      if (replayerRef.current) {
        replayerRef.current.pause(currentTime);
        if (wasPlaying) {
          replayerRef.current.play();
        }
      }
    }
  };

  // Initialize replayer with configuration
  const initReplayer = (playbackSpeed: number = 1, skipInactiveFlag: boolean = true, showDebugInfo: boolean = false) => {
    if (!events.length || !containerRef.current) return;

    try {
      // Initialize the replayer with configuration
      replayerRef.current = new rrweb.Replayer(events, {
        root: containerRef.current,
        speed: playbackSpeed,
        skipInactive: skipInactiveFlag,
        showWarning: true,
        showDebug: showDebugInfo,
        blockClass: 'rr-block',
        liveMode: false,
        pauseAnimation: true,
        mouseTail: {
          duration: 500,
          lineCap: 'round',
          lineWidth: 3,
          strokeStyle: 'rgba(75, 85, 99, 0.8)',
        },
        useVirtualDom: true,
        insertStyleRules: [
          '.replayer-wrapper { background-color: #f9fafb; }',
          '.replayer-mouse { width: 12px; height: 12px; }',
        ],
      });

      // Calculate total duration
      if (events.length >= 2) {
        const firstEvent = events[0];
        const lastEvent = events[events.length - 1];
        setDuration(lastEvent.timestamp - firstEvent.timestamp);
      }

      // Add event listeners for various replay events
      replayerRef.current.on('start', () => {
        setIsPlaying(true);
        addEventLog('Replay started');
      });

      replayerRef.current.on('pause', () => {
        setIsPlaying(false);
        addEventLog('Replay paused');
      });

      replayerRef.current.on('finish', () => {
        setIsPlaying(false);
        addEventLog('Replay finished');
      });

      replayerRef.current.on('resize', ((event: never) => {
        const {width, height} = event;
        addEventLog(`Viewport resized to ${width}x${height}`);
      }) as never);

      replayerRef.current.on('fullsnapshot-rebuilded', (() => {
        addEventLog('Full snapshot rebuilt');
      }) as never);

      replayerRef.current.on('load-stylesheet-start', () => {
        addEventLog('Loading stylesheet started');
      });

      replayerRef.current.on('load-stylesheet-end', () => {
        addEventLog('Loading stylesheet completed');
      });

      replayerRef.current.on('skip-start', ((event: never) => {
        const {speed: eventSpeed} = event;
        addEventLog(`Skipping inactive period (${eventSpeed}x)`);
      }) as never);

      replayerRef.current.on('skip-end', ((event: never) => {
        const {speed: eventSpeed} = event;
        addEventLog(`Resumed normal playback (${eventSpeed}x)`);
      }) as never);

      replayerRef.current.on('mouse-interaction', ((event: any) => {
        const {type, target} = event;
        addEventLog(`Mouse ${type} on ${target.tagName.toLowerCase()}`);
      }) as never);

      // Update current time periodically
      const timeUpdateInterval = setInterval(() => {
        if (replayerRef.current) {
          setCurrentTime(replayerRef.current.getCurrentTime());
        }
      }, 100);

      // Store cleanup function
      cleanupRef.current = () => clearInterval(timeUpdateInterval);

    } catch (error) {
      console.error('Error initializing replayer:', error);
      addEventLog('Error initializing replayer');
    }
  };

  // Helper function to add event logs
  const addEventLog = (message: string) => {
    const timestamp = new Date().toISOString().substring(11, 19);
    setEventLogs(prev => [...prev.slice(-19), `${timestamp} - ${message}`]);
  };

  // Initialize replayer when events are available or settings change
  useEffect(() => {
    if (events.length > 0 && containerRef.current) {
      // If replayer already exists, destroy it first
      if (replayerRef.current) {
        const currentTime = replayerRef.current.getCurrentTime();
        const wasPlaying = isPlaying;

        // Safely destroy current replayer
        safeDestroy();

        // Create new replayer with current settings
        initReplayer(speed, skipInactive, showDebug);

        // Restore position and play state
        if (replayerRef.current) {
          replayerRef.current.pause(currentTime);
          if (wasPlaying) {
            replayerRef.current.play();
          }
        }
      } else {
        // First time initialization
        initReplayer(speed, skipInactive, showDebug);
      }
    }

    // Cleanup function
    return () => {
      safeDestroy();
    };
  }, [events, speed, skipInactive, showDebug, isPlaying, initReplayer]);

  // Load events from localStorage
  const loadEventsFromStorage = (): boolean => {
    try {
      const storedEvents = localStorage.getItem('rrwebEvents');
      if (storedEvents) {
        const parsedEvents = JSON.parse(storedEvents) as eventWithTime[];
        console.log(`Loaded ${parsedEvents.length} events from localStorage`);

        // Clear current state
        safeDestroy();
        setCurrentTime(0);
        setIsPlaying(false);
        setEventLogs([]);

        // Set new events
        setEvents(parsedEvents);

        return true;
      } else {
        console.log('No events found in localStorage');
        return false;
      }
    } catch (error) {
      console.error('Failed to load events from localStorage:', error);
      alert('Failed to load recording. Please try again or create a new recording.');
      return false;
    }
  };

  // Try to load events when component mounts
  useEffect(() => {
    loadEventsFromStorage();
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      safeDestroy();
    };
  }, []);

  // Format time in mm:ss format
  const formatTime = (ms: number): string => {
    // Handle invalid or negative values
    if (!ms || ms < 0 || !isFinite(ms)) return '00:00';

    const totalSeconds = Math.floor(Math.abs(ms) / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Handle time slider change
  const handleTimeSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseInt(e.target.value, 10);
    setCurrentTime(newTime);
    if (replayerRef.current) {
      replayerRef.current.pause(newTime);
    }
  };

  // Handle time input for play from time
  const handlePlayFromTimeInput = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const timeInput = (form.elements.namedItem('timeInput') as HTMLInputElement).value;
    const [minutes, seconds] = timeInput.split(':').map(Number);
    if (isNaN(minutes) || isNaN(seconds)) {
      alert('Please enter a valid time in mm:ss format');
      return;
    }
    const timeMs = (minutes * 60 + seconds) * 1000;
    if (timeMs > duration) {
      alert(`Time exceeds recording duration (${formatTime(duration)})`);
      return;
    }
    playFromTime(timeMs);
  };

  // Handle time input for pause at time
  const handlePauseAtTimeInput = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const timeInput = (form.elements.namedItem('timeInput') as HTMLInputElement).value;
    const [minutes, seconds] = timeInput.split(':').map(Number);
    if (isNaN(minutes) || isNaN(seconds)) {
      alert('Please enter a valid time in mm:ss format');
      return;
    }
    const timeMs = (minutes * 60 + seconds) * 1000;
    if (timeMs > duration) {
      alert(`Time exceeds recording duration (${formatTime(duration)})`);
      return;
    }
    pauseAtTime(timeMs);
  };

  return (
    <div className="min-h-screen p-5 flex flex-col gap-8">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">rrweb Replay</h1>
        <Link
          href="/"
          className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] px-4 py-2 text-sm"
        >
          Back to Recording
        </Link>
      </header>

      <div className="flex flex-col gap-6">
        {/* Main controls */}
        <div className="flex flex-wrap gap-4">
          <button
            onClick={loadEventsFromStorage}
            className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm h-10 px-4"
          >
            Reload Recording
          </button>

          <button
            onClick={togglePlayback}
            disabled={events.length === 0}
            className={`rounded-full border border-solid border-transparent transition-colors flex items-center justify-center gap-2 font-medium text-sm h-10 px-4 ${
              events.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-foreground text-background hover:bg-[#383838] dark:hover:bg-[#ccc]'
            }`}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>

          {/* Speed control */}
          <div className="flex items-center gap-2">
            <span className="text-sm">Speed:</span>
            {[1, 2, 4, 8].map((s) => (
              <button
                key={s}
                onClick={() => changeSpeed(s)}
                disabled={events.length === 0}
                className={`rounded-full border border-solid transition-colors flex items-center justify-center gap-2 font-medium text-sm h-8 w-8 ${
                  speed === s
                    ? 'bg-foreground text-background'
                    : 'border-black/[.08] dark:border-white/[.145] hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          {/* Toggle controls */}
          <button
            onClick={toggleSkipInactive}
            disabled={events.length === 0}
            className={`rounded-full border border-solid transition-colors flex items-center justify-center gap-2 font-medium text-sm h-10 px-4 ${
              events.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : skipInactive
                  ? 'bg-foreground text-background'
                  : 'border-black/[.08] dark:border-white/[.145] hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            Skip Inactive
          </button>

          <button
            onClick={toggleDebug}
            disabled={events.length === 0}
            className={`rounded-full border border-solid transition-colors flex items-center justify-center gap-2 font-medium text-sm h-10 px-4 ${
              events.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : showDebug
                  ? 'bg-foreground text-background'
                  : 'border-black/[.08] dark:border-white/[.145] hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            Show Debug
          </button>
        </div>

        {/* Time controls */}
        {events.length > 0 && (
          <div className="flex flex-col gap-4">
            {/* Time slider */}
            <div className="flex items-center gap-4">
              <span className="text-sm w-16">{formatTime(currentTime)}</span>
              <input
                type="range"
                min="0"
                max={duration}
                value={currentTime}
                onChange={handleTimeSliderChange}
                className="flex-grow h-2 rounded-lg appearance-none bg-gray-200 dark:bg-gray-700"
              />
              <span className="text-sm w-16">{formatTime(duration)}</span>
            </div>

            {/* Time input forms */}
            <div className="flex flex-wrap gap-4">
              <form onSubmit={handlePlayFromTimeInput} className="flex items-center gap-2">
                <input
                  type="text"
                  name="timeInput"
                  placeholder="mm:ss"
                  pattern="[0-9]+:[0-5][0-9]"
                  className="w-20 p-2 border border-black/[.08] dark:border-white/[.145] rounded-md bg-transparent text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Play From
                </button>
              </form>

              <form onSubmit={handlePauseAtTimeInput} className="flex items-center gap-2">
                <input
                  type="text"
                  name="timeInput"
                  placeholder="mm:ss"
                  pattern="[0-9]+:[0-5][0-9]"
                  className="w-20 p-2 border border-black/[.08] dark:border-white/[.145] rounded-md bg-transparent text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Pause At
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Main replay container */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div
            ref={containerRef}
            className="w-full border border-black/[.08] dark:border-white/[.145] rounded-lg min-h-[600px] flex items-center justify-center lg:col-span-3"
          >
            {events.length === 0 ? (
              <div className="text-center p-8">
                <p className="text-lg mb-4">No recording loaded</p>
                <p className="text-sm opacity-70">
                  Click &quot;Reload Recording&quot; to load a session recording
                </p>
              </div>
            ) : null}
          </div>

          {/* Event logs panel */}
          {events.length > 0 && (
            <div
              className="border border-black/[.08] dark:border-white/[.145] rounded-lg p-4 h-[600px] overflow-y-auto">
              <h3 className="text-sm font-semibold mb-4">Event Logs</h3>
              <div className="flex flex-col gap-2">
                {eventLogs.length === 0 ? (
                  <p className="text-sm opacity-70">No events logged yet</p>
                ) : (
                  eventLogs.map((log, index) => (
                    <div key={index}
                         className="text-xs font-mono border-b border-black/[.03] dark:border-white/[.06] pb-1">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
