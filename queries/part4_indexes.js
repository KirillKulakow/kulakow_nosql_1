db = db.getSiblingDB("spotify");

const INDEX_NAME = "track_genre_popularity_danceability";
const query = {
  track_genre: "pop",
  "audio_features.danceability": { $gte: 0.7 },
};
const sort = { popularity: -1 };

function runQuery() {
  return db.tracks.find(query).sort(sort);
}

function printExplainStats(label, explainResult) {
  const stats = explainResult.executionStats;
  print(`\n=== ${label} ===`);
  print(`stage: ${stats.executionStages.stage}`);
  print(`nReturned: ${stats.nReturned}`);
  print(`totalDocsExamined: ${stats.totalDocsExamined}`);
  print(`totalKeysExamined: ${stats.totalKeysExamined}`);
  print(`executionTimeMillis: ${stats.executionTimeMillis}`);
  printjson(stats.executionStages);
}

function dropIndexIfExists(indexName) {
  if (db.tracks.getIndexes().some((idx) => idx.name === indexName)) {
    db.tracks.dropIndex(indexName);
  }
}

// --- Query 1: pop + danceability + sort by popularity ---

dropIndexIfExists(INDEX_NAME);

print("\n=== Indexes before (query 1) ===");
printjson(db.tracks.getIndexes());

print("\n=== explain() WITHOUT index (query 1) ===");
printExplainStats("Before index", runQuery().explain("executionStats"));

print("\n=== Creating compound index (ESR: equality → sort → range) ===");
db.tracks.createIndex(
  {
    track_genre: 1,
    popularity: -1,
    "audio_features.danceability": 1,
  },
  { name: INDEX_NAME },
);

print("\n=== explain() WITH index (query 1) ===");
printExplainStats("After index", runQuery().explain("executionStats"));

print("\n=== Query 1 result (first 5 tracks) ===");
printjson(runQuery().limit(5).toArray());

const WORK_INDEX_NAME = "work_music_instrumental_speechiness_explicit";
const workQuery = {
  "audio_features.instrumentalness": { $gt: 0.5 },
  "audio_features.speechiness": { $lt: 0.1 },
  explicit: false,
};

function runWorkQuery() {
  return db.tracks.find(workQuery);
}

dropIndexIfExists(WORK_INDEX_NAME);

print("\n=== explain() WITHOUT work index (query 2) ===");
printExplainStats(
  "Work query before index",
  runWorkQuery().explain("executionStats"),
);

print("\n=== Creating compound index for work music queries ===");
db.tracks.createIndex(
  {
    explicit: 1,
    "audio_features.speechiness": 1,
    "audio_features.instrumentalness": 1,
  },
  { name: WORK_INDEX_NAME },
);

print("\n=== Indexes after (query 2) ===");
printjson(db.tracks.getIndexes());

print("\n=== explain() WITH work index (query 2) ===");
printExplainStats(
  "Work query after index",
  runWorkQuery().explain("executionStats"),
);

print("\n=== Query 2 result (first 5 tracks) ===");
printjson(runWorkQuery().limit(5).toArray());
