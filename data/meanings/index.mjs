import { majorMeanings } from "./major.mjs";
import { cupsMeanings } from "./cups.mjs";
import { pentaclesMeanings } from "./pentacles.mjs";
import { swordsMeanings } from "./swords.mjs";
import { wandsMeanings } from "./wands.mjs";

export const meanings = {
  ...majorMeanings,
  ...cupsMeanings,
  ...pentaclesMeanings,
  ...swordsMeanings,
  ...wandsMeanings,
};

export default meanings;
