/**
 * Role Debug Panel - For testing role fetching
 * Remove this file in production
 */

import React, { useState } from 'react';
import { useAuthStore } from '../stores/auth-store';
import { AuthorizationUtil } from '../../../shared/utils/authorization.util';
import { RoleDebugUtil } from '../utils/role-debug.util';

export const RoleDebugPanel: React.FC = () => {
    const { userRoles, fetchUserRoles, error } = useAuthStore();
    const [isLoading, setIsLoading] = useState(false);
    const [debugOutput, setDebugOutput] = useState<string>('');

    const handleFetchRoles = async () => {
        setIsLoading(true);
        try {
            await fetchUserRoles();
            setDebugOutput('✅ Roles fetched successfully');
        } catch (error) {
            setDebugOutput(`❌ Error: ${error}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleFullDebug = async () => {
        setIsLoading(true);
        
        // Capture console output
        const originalLog = console.log;
        const originalGroup = console.group;
        const originalGroupEnd = console.groupEnd;
        const originalWarn = console.warn;
        const originalError = console.error;
        
        let output = '';
        const captureOutput = (...args: any[]) => {
            output += args.join(' ') + '\n';
        };
        
        console.log = captureOutput;
        console.group = captureOutput;
        console.groupEnd = () => {};
        console.warn = captureOutput;
        console.error = captureOutput;
        
        try {
            await RoleDebugUtil.fullDebug();
            setDebugOutput(output);
        } catch (error) {
            setDebugOutput(`❌ Debug Error: ${error}`);
        } finally {
            // Restore console
            console.log = originalLog;
            console.group = originalGroup;
            console.groupEnd = originalGroupEnd;
            console.warn = originalWarn;
            console.error = originalError;
            
            setIsLoading(false);
        }
    };

    const authTests = [
        { name: 'isGlobalManager()', result: AuthorizationUtil.isGlobalManager() },
        { name: 'canCreateUser()', result: AuthorizationUtil.canCreateUser() },
        { name: 'canCreateProject()', result: AuthorizationUtil.canCreateProject() },
        { name: 'hasRole("MANAGER")', result: AuthorizationUtil.hasRole('MANAGER') },
        { name: 'hasRole("MEMBER")', result: AuthorizationUtil.hasRole('MEMBER') },
    ];

    return (
        <div className="fixed top-4 right-4 w-96 bg-white shadow-lg border rounded-lg p-4 z-50 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg">🔍 Role Debug Panel</h3>
                <span className="text-xs text-gray-500">DEV ONLY</span>
            </div>

            {/* Actions */}
            <div className="space-y-2 mb-4">
                <button
                    onClick={handleFetchRoles}
                    disabled={isLoading}
                    className="w-full px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                >
                    {isLoading ? '⏳ Loading...' : '📡 Fetch Roles'}
                </button>
                
                <button
                    onClick={handleFullDebug}
                    disabled={isLoading}
                    className="w-full px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                >
                    🚀 Full Debug
                </button>
            </div>

            {/* Current State */}
            <div className="mb-4">
                <h4 className="font-semibold mb-2">📊 Current State:</h4>
                <div className="text-sm space-y-1">
                    <div>🎭 Roles Count: {userRoles?.length || 0}</div>
                    <div className={`${error ? 'text-red-600' : 'text-gray-600'}`}>
                        📢 Status: {error || 'OK'}
                    </div>
                </div>
            </div>

            {/* Role List */}
            {userRoles && userRoles.length > 0 && (
                <div className="mb-4">
                    <h4 className="font-semibold mb-2">🎭 Current Roles:</h4>
                    <div className="text-xs space-y-1 max-h-20 overflow-y-auto">
                        {userRoles.map((role, index) => (
                            <div key={role.id || index} className="p-2 bg-gray-100 rounded">
                                <div>Role: {role.role?.name || role.roleName || 'Unknown'}</div>
                                <div>Scope: {role.scope?.toString() || 'N/A'}</div>
                                <div>Scope ID: {role.scopeId || role.entityId || 'N/A'}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Authorization Tests */}
            <div className="mb-4">
                <h4 className="font-semibold mb-2">🔐 Authorization Tests:</h4>
                <div className="text-xs space-y-1">
                    {authTests.map((test, index) => (
                        <div key={index} className="flex justify-between">
                            <span>{test.name}</span>
                            <span className={test.result ? 'text-green-600' : 'text-red-600'}>
                                {test.result ? '✅' : '❌'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Debug Output */}
            {debugOutput && (
                <div className="mb-4">
                    <h4 className="font-semibold mb-2">📝 Debug Output:</h4>
                    <pre className="text-xs bg-gray-100 p-2 rounded max-h-32 overflow-y-auto whitespace-pre-wrap">
                        {debugOutput}
                    </pre>
                </div>
            )}
        </div>
    );
};
