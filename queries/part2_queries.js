db = db.getSiblingDB("spotify");

print("\n=== Query 1: danceability + energy + duration ===");
printjson(
  db.tracks
    .find({
      "audio_features.danceability": { $gt: 0.7 },
      "audio_features.energy": { $gt: 0.7 },
      "audio_features.duration_sec": { $gte: 180, $lte: 300 },
    })
    .limit(10)
    .toArray(),
);

print("\n=== Query 2: top artists by track count ===");
printjson(
  db.tracks
    .aggregate([
      { $unwind: "$artists" },
      {
        $group: {
          _id: "$artists",
          count: { $sum: 1 },
          min_popularity: { $min: "$popularity" },
          avg_popularity: { $avg: "$popularity" },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ])
    .toArray(),
);

print("\n=== Query 3: tempo outliers by genre ===");
printjson(
  db.tracks
    .aggregate([
      {
        $group: {
          _id: "$track_genre",
          avg_tempo: { $avg: "$audio_features.tempo" },
          std_dev: { $stdDevPop: "$audio_features.tempo" },
        },
      },
      {
        $addFields: {
          genre: "$_id",
          outlier_threshold: {
            $add: ["$avg_tempo", { $multiply: [2, "$std_dev"] }],
          },
        },
      },
      {
        $lookup: {
          from: "tracks",
          let: { genre: "$genre", threshold: "$outlier_threshold" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$track_genre", "$$genre"] },
                    { $gt: ["$audio_features.tempo", "$$threshold"] },
                  ],
                },
              },
            },
            {
              $project: {
                _id: 1,
                track_name: 1,
                popularity: 1,
                artists: 1,
                audio_features: { tempo: "$audio_features.tempo" },
              },
            },
          ],
          as: "outlier_tracks",
        },
      },
      {
        $project: {
          _id: 0,
          genre: 1,
          avg_tempo: 1,
          outlier_threshold: 1,
          outlier_tracks: 1,
        },
      },
      { $sort: { genre: 1 } },
    ])
    .toArray(),
);

print("\n=== Query 4: background work tracks ===");
printjson(
  db.tracks
    .find({
      "audio_features.loudness": { $lt: -10 },
      "audio_features.speechiness": { $lt: 0.1 },
      "audio_features.instrumentalness": { $gt: 0.5 },
      explicit: false,
    })
    .limit(10)
    .toArray(),
);
