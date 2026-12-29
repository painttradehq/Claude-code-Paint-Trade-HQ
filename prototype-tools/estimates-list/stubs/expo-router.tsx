// Stand-in for expo-router in the mock-up: navigation does nothing, focus runs once.
import React from 'react';
const say = (to: any) => { try { window.dispatchEvent(new CustomEvent('pthq:navigate', { detail: typeof to === 'string' ? to : to?.pathname || '' })); } catch { /* */ } };
const router = { push: (to: any) => say(to), replace: (_: any) => {}, back: () => {}, setParams: (_: any) => {}, navigate: (_: any) => {}, canGoBack: () => false };
export { router };
export const useRouter = () => router;
export const usePathname = () => ((globalThis as any).__pthqPath || '/admin/estimates');
export const useLocalSearchParams = () => ({} as any);
export const useGlobalSearchParams = () => ({} as any);
export const useSegments = () => ['admin', 'estimates'];
export const useFocusEffect = (cb: () => any) => { React.useEffect(() => { const r = cb(); return typeof r === 'function' ? r : undefined; }, [cb]); };
export const Link = ({ children }: any) => <>{children}</>;
export const Redirect = () => null;
export const Stack: any = Object.assign(() => null, { Screen: () => null });
export default { useRouter };
