import { getGroupWatchlist } from "./models/groupModel.js";

const result = await getGroupWatchlist(6, 3);

console.log(result);
