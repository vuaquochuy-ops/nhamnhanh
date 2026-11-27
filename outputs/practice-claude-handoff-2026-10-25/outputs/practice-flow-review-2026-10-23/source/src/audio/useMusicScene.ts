import { useEffect } from 'react';
import { MusicScene, setMusicScene } from './music';

/** Đang ở màn hình này thì phát nhạc của cảnh đó; rời đi thì về nhạc màn hình chính */
export function useMusicScene(scene: MusicScene) {
  useEffect(() => {
    setMusicScene(scene);
    return () => setMusicScene('menu');
  }, [scene]);
}
