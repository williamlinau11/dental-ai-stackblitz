
import React from "react";
import DentalClinicChatDemo from "./DentalClinicChatDemo.jsx";

export default function App(){
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
      <header className="text-center mb-10">
        <h1 className="text-3xl font-bold text-sky-700 mb-2">Dental Clinic AI Chat — Test Ground</h1>
        <p className="text-gray-600 max-w-xl mx-auto">
          Welcome to your AI chat interface test environment. Use this page to simulate a dental clinic onboarding experience — fill in clinic details, set booking availability, and interact with the AI assistant.
        </p>
      </header>
      <main className="w-full max-w-6xl bg-white rounded-2xl shadow-lg border overflow-hidden">
        <DentalClinicChatDemo />
      </main>
      <footer className="mt-8 text-xs text-gray-500">
        &copy; {new Date().getFullYear()} Dental AI Demo. For testing purposes only.
      </footer>
    </div>
  );
}
