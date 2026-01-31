import React from 'react';
import { MessageCircle } from 'lucide-react';

export const ChatWelcomeScreen: React.FC = () => {
    return (
        <div className="flex h-full flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200/60 bg-gradient-to-br from-white via-slate-50/50 to-blue-50/30 text-slate-600 p-10">
            <div className="mx-auto max-w-lg text-center space-y-5">
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-blue-100/80 via-indigo-100/70 to-purple-100/60 text-blue-600 shadow-lg animate-pulse">
                    <MessageCircle className="h-14 w-14" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-2xl font-semibold text-slate-900">Welcome to Messages</h2>
                    <p className="text-sm text-slate-600">
                        Select a conversation from the sidebar to start chatting with your teammates in real time.
                    </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <span className="rounded-lg border border-green-100 bg-white/80 px-3 py-1.5 shadow-sm hover:shadow-md transition-shadow duration-200">Real-time messaging</span>
                    <span className="rounded-lg border border-blue-100 bg-white/80 px-3 py-1.5 shadow-sm hover:shadow-md transition-shadow duration-200">Team collaboration</span>
                    <span className="rounded-lg border border-purple-100 bg-white/80 px-3 py-1.5 shadow-sm hover:shadow-md transition-shadow duration-200">Secure chat</span>
                </div>
            </div>
        </div>
    );
};
