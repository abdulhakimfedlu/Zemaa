/* What was already loaded, to show while there is no internet. Kept in memory until another parent is chosen. */
const loaded = new Map<unknown, Map<string, unknown>>()

/** `load` is the function from parentApi, and `arg` what it was asked. */
export const getLoaded = (load: unknown, arg: string) => loaded.get(load)?.get(arg)
export const keepLoaded = (load: unknown, arg: string, data: unknown) => void loaded.set(load, new Map(loaded.get(load)).set(arg, data))
export const forgetLoaded = () => loaded.clear()
