import { PROFILE_IMAGES } from "@/constants/profile-images";
import { Image, ImageRef } from "expo-image";
import { useCallback, useEffect, useRef, useState } from "react";

// Décode les images à l'avance : un ImageRef s'affiche sans délai de chargement.
export function usePreloadedImages(keys: string[]) {
  const [loaded, setLoaded] = useState<Record<string, ImageRef>>({});
  const wanted = useRef(new Set<string>());
  const requested = useRef(new Set<string>());
  const signature = [...new Set(keys)].join("|");

  useEffect(() => {
    const nextKeys = signature.split("|").filter(Boolean);
    wanted.current = new Set(nextKeys);
    requested.current = new Set(
      [...requested.current].filter((key) => wanted.current.has(key)),
    );

    setLoaded((prev) =>
      Object.fromEntries(
        Object.entries(prev).filter(([key]) => wanted.current.has(key)),
      ),
    );

    nextKeys
      .filter((key) => !requested.current.has(key))
      .forEach((key) => {
        requested.current.add(key);
        Image.loadAsync(PROFILE_IMAGES[key])
          .then((ref) => {
            if (wanted.current.has(key)) {
              setLoaded((prev) => ({ ...prev, [key]: ref }));
            }
          })
          .catch((error) => {
            requested.current.delete(key);
            console.warn("Préchargement des images impossible", error);
          });
      });
  }, [signature]);

  return useCallback(
    (key: string) => loaded[key] ?? PROFILE_IMAGES[key],
    [loaded],
  );
}
