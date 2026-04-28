const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

// 1. Charger le proto avec keepCase: true pour garder "movie_id"
const packageDef = protoLoader.loadSync('movie.proto', {
    keepCase: true, // IMPORTANT : garde les noms tels qu'ils sont dans le .proto
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const movieProto = grpc.loadPackageDefinition(packageDef).movie;

const movies = [
    { id: '1', title: 'Inception', description: 'Film de science-fiction' },
    { id: '2', title: 'Interstellar', description: 'Voyage spatial' }
];

const movieService = {
    getMovie: (call, callback) => {
        // 2. Maintenant call.request.movie_id existera bien
        const movie = movies.find(m => m.id === call.request.movie_id);
        
        if (movie) {
            callback(null, { movie });
        } else {
            // Optionnel : retourner une erreur si non trouvé
            callback(null, { movie: null });
        }
    },

    searchMovies: (call, callback) => {
        callback(null, { movies });
    }
};

const server = new grpc.Server();
server.addService(movieProto.MovieService.service, movieService);

server.bindAsync(
    '0.0.0.0:50051',
    grpc.ServerCredentials.createInsecure(),
    (err, port) => {
        if (err) {
            console.error(err);
            return;
        }
        console.log(`Movie Microservice running on port ${port}`);
    }
);