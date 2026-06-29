db = db.getSiblingDB("spotify");

print("\n=== Query 1: top 10 artists by avg popularity ===");
printjson(
  db.tracks
    .aggregate([
      { $unwind: "$artists" },
      {
        $group: {
          _id: "$artists",
          track_count: { $sum: 1 },
          avg_popularity: { $avg: "$popularity" },
        },
      },
      { $match: { track_count: { $gte: 5 } } },
      { $sort: { avg_popularity: -1 } },
      { $limit: 10 },
      {
        $project: {
          _id: 0,
          artist: "$_id",
          avg_popularity: 1,
        },
      },
    ])
    .toArray(),
);

print("\n=== Query 2: mood distribution ===");
printjson(
  db.tracks
    .aggregate([
      {
        $addFields: {
          mood: {
            $switch: {
              branches: [
                {
                  case: {
                    $and: [
                      { $gte: ["$audio_features.valence", 0.5] },
                      { $gte: ["$audio_features.energy", 0.5] },
                    ],
                  },
                  then: "happy",
                },
                {
                  case: {
                    $and: [
                      { $lt: ["$audio_features.valence", 0.5] },
                      { $gte: ["$audio_features.energy", 0.5] },
                    ],
                  },
                  then: "angry",
                },
                {
                  case: {
                    $and: [
                      { $gte: ["$audio_features.valence", 0.5] },
                      { $lt: ["$audio_features.energy", 0.5] },
                    ],
                  },
                  then: "calm",
                },
                {
                  case: {
                    $and: [
                      { $lt: ["$audio_features.valence", 0.5] },
                      { $lt: ["$audio_features.energy", 0.5] },
                    ],
                  },
                  then: "sad",
                },
              ],
            },
          },
        },
      },
      {
        $group: {
          _id: "$mood",
          track_count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          mood: "$_id",
          track_count: 1,
        },
      },
      { $sort: { mood: 1 } },
    ])
    .toArray(),
);

print("\n=== Query 3: best genres for dancing ===");
printjson(
  db.tracks
    .aggregate([
      {
        $group: {
          _id: "$track_genre",
          avg_danceability: { $avg: "$audio_features.danceability" },
          avg_energy: { $avg: "$audio_features.energy" },
          avg_valence: { $avg: "$audio_features.valence" },
          track_count: { $sum: 1 },
        },
      },
      { $match: { track_count: { $gte: 100 } } },
      {
        $project: {
          _id: 0,
          genre: "$_id",
          avg_danceability: 1,
          avg_energy: 1,
          avg_valence: 1,
          track_count: 1,
        },
      },
      { $sort: { avg_danceability: -1, avg_energy: -1, avg_valence: -1 } },
      { $limit: 10 },
    ])
    .toArray(),
);
