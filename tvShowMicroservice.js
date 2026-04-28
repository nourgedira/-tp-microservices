const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

// 1. Chargement avec keepCase: true pour respecter "tv_show_id"
const packageDef = protoLoader.loadSync('tvShow.proto', {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});

const tvShowProto = grpc.loadPackageDefinition(packageDef).tvShow;

const tvShows = [
  { id: '1', title: 'Breaking Bad', description: 'Série dramatique' },
  { id: '2', title: 'Dark', description: 'Science-fiction allemande' }
];

const tvShowService = {
  getTvshow: (call, callback) => {
    // 2. Maintenant call.request.tv_show_id est reconnu correctement
    const tv_show = tvShows.find(t => t.id === call.request.tv_show_id);
    
    if (tv_show) {
      callback(null, { tv_show });
    } else {
      callback(null, { tv_show: null });
    }
  },

  searchTvshows: (call, callback) => {
    // 3. Assure-toi que la clé correspond au message dans le .proto (tv_shows)
    callback(null, { tv_shows: tvShows });
  }
};

const server = new grpc.Server();
server.addService(tvShowProto.TVShowService.service, tvShowService);

server.bindAsync(
  '0.0.0.0:50052',
  grpc.ServerCredentials.createInsecure(),
  (err, port) => {
    if (err) {
      console.error("Erreur de liaison :", err);
      return;
    }
    console.log(`TV Show Microservice running on port ${port}`);
  }
);