import { useState, useEffect } from "react";
import storageService from "../services/storageService";

export default function useStorage(key, defaultValue) {
  const [value, setValue] = useState(() => storageService.read(key, defaultValue));

  useEffect(() => {
    storageService.write(key, value);
  }, [key, value]);

  return [value, setValue];
}
