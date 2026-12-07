import { User } from "../Types/AppTypes";
import { API_URI } from "./Config";
import { AXIOS_API } from "./Axios";

export const fetchShowNames = async (userData: User, ACCESS_TOKEN: string) => {
  console.log("fetchshownames");
  let shows = [];
  for (let i = 0; i < userData.shows.length; i++) {
    let response = await AXIOS_API.get(`${API_URI}/shows/name/${userData.shows[i]}`, {
      headers: {
        "x-access-token": ACCESS_TOKEN,
      },
    });
    shows.push(response.data.show);
  }
  return shows;
};
