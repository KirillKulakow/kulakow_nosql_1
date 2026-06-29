// mongosh
db = db.getSiblingDB("spotify");

db.tracks.drop();
db.createCollection("tracks");

const count = db.tracks_raw.countDocuments({});
print(`Завантажуємо ${count} треків...`);

const limit = 10000;
let lastId = null;
let processed = 0;

while (processed < count) {
  const query = lastId ? { _id: { $gt: lastId } } : {};
  const tracks = db.tracks_raw
    .find(query)
    .sort({ _id: 1 })
    .limit(limit)
    .toArray();
  if (tracks.length === 0) break;

  lastId = tracks[tracks.length - 1]._id;

  const new_tracks = [];

  for (const track of tracks) {
    let popularity_tier = "unknown";
    if (track.popularity >= 70) {
      popularity_tier = "high";
    } else if (track.popularity >= 40) {
      popularity_tier = "medium";
    } else {
      popularity_tier = "low";
    }

    const new_track = {
      track_id: track.track_id,
      track_name: track.track_name,
      artists: track.artists.split(";").map((artist) => artist.trim()),
      album_name: track.album_name,
      explicit: track.explicit,
      duration_ms: track.duration_ms,
      popularity: track.popularity,
      track_genre: track.track_genre,
      audio_features: {
        key: track.key,
        time_signature: track.time_signature,
        danceability: track.danceability,
        energy: track.energy,
        loudness: track.loudness,
        mode: track.mode,
        tempo: track.tempo,
        speechiness: track.speechiness,
        acousticness: track.acousticness,
        instrumentalness: track.instrumentalness,
        liveness: track.liveness,
        valence: track.valence,
        duration_sec: Math.floor(track.duration_ms / 1000, 1),
        popularity_tier: popularity_tier,
      },
    };
    new_tracks.push(new_track);
  }
  db.tracks.insertMany(new_tracks);

  processed += tracks.length;
  print(`Завантажено ${processed} треків`);
}

print(`Завантажено ${db.tracks.countDocuments({})} треків`);
print("Приклад документа:");
printjson(db.tracks.findOne());
