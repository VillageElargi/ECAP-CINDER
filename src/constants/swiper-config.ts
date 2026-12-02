import { Dimensions } from "react-native";

export const SCREEN_WIDTH = Dimensions.get("window").width;
export const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

export const MAX_ERRORS = 5;
export const FIRST_WARNING_ERRORS = 3;
export const WARNING_MIN_DISPLAY_SECONDS = 5;
export const SWIPES_BEFORE_MATCH = 0;
export const IMAGES_TO_PRELOAD = 3;
export const SLIDESHOW_INTERVAL_MS = 5000;

export type WindowRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};
