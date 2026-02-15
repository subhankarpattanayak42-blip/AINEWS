import React, { useState } from 'react';

interface UserConfigProps {
    users: string[];
    onAddUser: (handle: string) => void;
    onRemoveUser: (handle: string) => void;
}

export const UserConfig: React.FC<UserConfigProps> = ({ users, onAddUser, onRemoveUser }) => {
    const [newHandle, setNewHandle] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newHandle.trim()) {
            onAddUser(newHandle.trim().replace(/^@/, '')); // Remove @ if present
            setNewHandle('');
        }
    };

    return (
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 mb-8 shadow-lg">
            <h2 className="text-xl font-bold text-white mb-4">Manage Users</h2>

            <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
                <input
                    type="text"
                    value={newHandle}
                    onChange={(e) => setNewHandle(e.target.value)}
                    placeholder="Enter Twitter handle (e.g. elonmusk)"
                    className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors"
                >
                    Add User
                </button>
            </form>

            <div className="flex flex-wrap gap-2">
                {users.map((user) => (
                    <div
                        key={user}
                        className="flex items-center gap-2 bg-slate-700 text-slate-200 px-3 py-1.5 rounded-full border border-slate-600 group hover:border-slate-500 transition-colors"
                    >
                        <span className="text-sm">@{user}</span>
                        <button
                            onClick={() => onRemoveUser(user)}
                            className="text-slate-400 hover:text-red-400 transition-colors"
                            aria-label={`Remove ${user}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
