"use client";

import Image from "next/image";
import {useEffect, useRef, useState} from "react";
import * as rrweb from "rrweb";
import type {eventWithTime} from "@rrweb/types";
import Link from "next/link";

export default function Home() {
  // State for interactive elements
  const [buttonText, setButtonText] = useState("Click Me");
  const [inputValue, setInputValue] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [selectValue, setSelectValue] = useState("option1");
  const [counter, setCounter] = useState(0);
  const [formData, setFormData] = useState({name: "", email: ""});
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [selectedColor, setSelectedColor] = useState("#3B82F6");
  const [sliderValue, setSliderValue] = useState(50);

  // State for rrweb recording
  // 使用 ref 存储事件，避免状态更新被录制
  const eventsRef = useRef<eventWithTime[]>([]);

  // Initialize rrweb recording
  useEffect(() => {
    const stopFn = rrweb.record({
      emit(event) {
        console.log(event);
        // 直接修改 ref，不触发重新渲染
        eventsRef.current = [...eventsRef.current, event];
      },
    });

    return () => stopFn?.();
  }, []);

  const saveEventsAndReplay = () => {
    try {
      // 使用 ref 中的数据
      localStorage.setItem('rrwebEvents', JSON.stringify(eventsRef.current));
      console.log(`Saved ${eventsRef.current.length} events to localStorage`);
    } catch (error) {
      console.error('Failed to save events to localStorage:', error);
    }
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    // Reset form after 3 seconds
    setTimeout(() => setFormSubmitted(false), 3000);
  };
  return (
    <div
      className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-5 gap-16 font-[family-name:var(--font-geist-sans)]">
      <header className="w-full flex justify-end">
        <Link
          href="/replay"
          onClick={saveEventsAndReplay}
          className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] px-4 py-2 text-sm"
        >
          Go to Replay
        </Link>
      </header>
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={180}
          height={38}
          priority
        />

        {/* Interactive Elements for Testing */}
        <div className="w-full max-w-5xl p-6 border border-black/[.08] dark:border-white/[.145] rounded-lg">
          <h2 className="text-xl font-bold mb-6">Interactive Elements for Testing</h2>

          {/* Grid container for multi-column layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Button that changes text */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Interactive Button</h3>
              <button
                className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm h-10 px-4"
                onClick={() => setButtonText(buttonText === "Click Me" ? "Clicked!" : "Click Me")}
              >
                {buttonText}
              </button>
            </div>

            {/* Text input */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Text Input</h3>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type something..."
                className="w-full p-2 border border-black/[.08] dark:border-white/[.145] rounded-md bg-transparent"
              />
              {inputValue && (
                <p className="mt-2 text-sm">You typed: {inputValue}</p>
              )}
            </div>

            {/* Checkbox */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Checkbox</h3>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => setIsChecked(!isChecked)}
                  className="h-4 w-4"
                />
                <span>Check me</span>
              </label>
              <p className="mt-2 text-sm">Status: {isChecked ? "Checked" : "Unchecked"}</p>
            </div>

            {/* Dropdown/Select */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Dropdown Select</h3>
              <select
                value={selectValue}
                onChange={(e) => setSelectValue(e.target.value)}
                className="w-full p-2 border border-black/[.08] dark:border-white/[.145] rounded-md bg-transparent"
              >
                <option value="option1">Option 1</option>
                <option value="option2">Option 2</option>
                <option value="option3">Option 3</option>
              </select>
              <p className="mt-2 text-sm">Selected: {selectValue}</p>
            </div>

            {/* Counter with increment/decrement */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Counter</h3>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCounter(counter - 1)}
                  className="w-8 h-8 rounded-full border border-solid border-black/[.08] dark:border-white/[.145] flex items-center justify-center"
                >
                  -
                </button>
                <span className="text-lg font-bold">{counter}</span>
                <button
                  onClick={() => setCounter(counter + 1)}
                  className="w-8 h-8 rounded-full border border-solid border-black/[.08] dark:border-white/[.145] flex items-center justify-center"
                >
                  +
                </button>
              </div>
            </div>

            {/* Simple Form */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Simple Form</h3>
              {formSubmitted ? (
                <div className="p-4 bg-green-100 dark:bg-green-900 rounded-md">
                  <p>Form submitted successfully!</p>
                  <p>Name: {formData.name}</p>
                  <p>Email: {formData.email}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                  <input
                    type="text"
                    placeholder="Name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="p-2 border border-black/[.08] dark:border-white/[.145] rounded-md bg-transparent"
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="p-2 border border-black/[.08] dark:border-white/[.145] rounded-md bg-transparent"
                    required
                  />
                  <button
                    type="submit"
                    className="mt-2 rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm h-10 px-4"
                  >
                    Submit Form
                  </button>
                </form>
              )}
            </div>

            {/* Color Picker */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Color Picker</h3>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-4">
                  <input
                    type="color"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="w-12 h-10 cursor-pointer border-0"
                  />
                  <span>{selectedColor}</span>
                </div>
                <div
                  className="w-full h-16 rounded-md mt-2 border border-black/[.08] dark:border-white/[.145]"
                  style={{backgroundColor: selectedColor}}
                ></div>
              </div>
            </div>

            {/* Drag and Drop */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Drag and Drop</h3>
              <div
                className="w-full h-32 border-2 border-dashed border-black/[.08] dark:border-white/[.145] rounded-md flex items-center justify-center cursor-pointer"
                onDragOver={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.add('bg-black/[.02]', 'dark:bg-white/[.02]');
                }}
                onDragLeave={(e) => {
                  e.currentTarget.classList.remove('bg-black/[.02]', 'dark:bg-white/[.02]');
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.currentTarget.classList.remove('bg-black/[.02]', 'dark:bg-white/[.02]');
                  alert('File dropped! (This is just a demo, no actual upload happens)');
                }}
              >
                <p className="text-center text-sm">
                  Drag and drop files here<br/>
                  <span className="text-xs opacity-70">(Demo only, no actual upload)</span>
                </p>
              </div>
            </div>

            {/* Slider */}
            <div className="bg-white/5 p-4 rounded-lg border border-black/[.03] dark:border-white/[.06]">
              <h3 className="text-sm font-semibold mb-2">Slider</h3>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm">0</span>
                  <span className="text-sm font-bold">{sliderValue}</span>
                  <span className="text-sm">100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={sliderValue}
                  onChange={(e) => setSliderValue(parseInt(e.target.value))}
                  className="w-full"
                />
                <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full mt-2 overflow-hidden">
                  <div
                    className="bg-blue-500 h-full rounded-full"
                    style={{width: `${sliderValue}%`}}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
