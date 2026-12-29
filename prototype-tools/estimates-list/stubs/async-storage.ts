const mem: Record<string, string> = {};
const AsyncStorage = { getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => { mem[k] = v; }, removeItem: async (k: string) => { delete mem[k]; }, clear: async () => {} };
export default AsyncStorage;
