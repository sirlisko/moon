import type { AboutFullMoons } from "./types.js";

export const en: AboutFullMoons = {
  byMonth: [
    "January's full moon, named after the howling of wolves in the depths of the northern winter. The name is thought to be English, brought to North America by settlers.",
    "February's full moon, named after the heavy snow that falls in North America at this time of year.",
    "March's full moon. It's usually said to be named after the earthworms that come out as the ground thaws, but an account from the 1760s speaks of larvae emerging from tree bark.",
    "April's full moon, named after the pink phlox, a wildflower that blooms in North America in early spring. The Moon itself doesn't turn pink.",
    "May's full moon, named after the flowers that bloom across North America in spring.",
    "June's full moon, named after the strawberries that ripen in North America this month. It has nothing to do with the Moon's color.",
    "July's full moon, named after the new antlers that male deer, or bucks, grow at this time of year.",
    "August's full moon, named after the sturgeon, a large fish once plentiful at this time of year in North America's Great Lakes.",
    "The full moon nearest the September equinox; some years it falls in October. Farmers could keep bringing in the harvest by its light.",
    "October's full moon, named after the hunting season: game was well fed, and people stocked up on meat for the northern winter.",
    "November's full moon, named after the beavers of North America. Some say it's because they finish preparing their lodges for winter around now, others because it was the season for trapping them.",
    "December's full moon, named after the cold of the North American winter. The name is attributed to the Mohawk, a Native American people.",
  ],
  corn: "September's full moon in the years when the Harvest Moon falls in October. It's named after the corn that ripens in North America this month.",
  blue: "The second full moon in the same month, which happens every two or three years. It isn't actually blue. The name used to mean the third of four full moons in a season; today's meaning comes from a magazine's mistake in 1946.",
  origin: "These names come from Native American, colonial American and European traditions, and became popular through US almanacs.",
  supermoon: "A full moon that happens when the Moon is near the closest point of its orbit to Earth.",
  supermoonSize: (km, percent) =>
    `At ${km}, this one looks about ${percent}% larger than an average full moon, which is hard to tell by eye.`,
  eclipse: {
    penumbral: "The Moon passes through the faint outer part of Earth's shadow and dims so slightly that it's easy to miss.",
    partial: "Part of the Moon passes through the dark inner part of Earth's shadow, which seems to take a bite out of it. You can see it wherever the Moon is up at that moment.",
    total: "The whole Moon passes into Earth's shadow and turns reddish, lit only by sunlight that has come through our atmosphere. You can see it wherever the Moon is up at that moment.",
  },
};
