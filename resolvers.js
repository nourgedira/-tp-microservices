const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

// Configuration pour garder les noms du .proto (snake_case)
const loaderOptions = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

const movieProto = grpc.loadPackageDefinition(
  protoLoader.loadSync('movie.proto', loaderOptions) // Ajout des options
).movie;

const tvShowProto = grpc.loadPackageDefinition(
  protoLoader.loadSync('tvShow.proto', loaderOptions) // Ajout des options
).tvShow;

const resolvers = {
  Query: {
    movie: (_, { id }) => {
      const client = new movieProto.MovieService(
        'localhost:50051',
        grpc.credentials.createInsecure()
      );

      return new Promise((resolve, reject) => {
        // Grâce à keepCase: true, movie_id est bien envoyé tel quel
        client.getMovie({ movie_id: id }, (err, res) => {
          if (err) reject(err);
          else resolve(res.movie);
        });
      });
    },

    movies: () => {
      const client = new movieProto.MovieService(
        'localhost:50051',
        grpc.credentials.createInsecure()
      );

      return new Promise((resolve, reject) => {
        client.searchMovies({}, (err, res) => {
          if (err) reject(err);
          else resolve(res.movies);
        });
      });
    },

    tvShow: (_, { id }) => {
      const client = new tvShowProto.TVShowService(
        'localhost:50052',
        grpc.credentials.createInsecure()
      );

      return new Promise((resolve, reject) => {
        client.getTvshow({ tv_show_id: id }, (err, res) => {
          if (err) reject(err);
          else resolve(res.tv_show);
        });
      });
    },

    tvShows: () => {
      const client = new tvShowProto.TVShowService(
        'localhost:50052',
        grpc.credentials.createInsecure()
      );

      return new Promise((resolve, reject) => {
        client.searchTvshows({}, (err, res) => {
          if (err) reject(err);
          else resolve(res.tv_shows);
        });
      });
    }
  }
};

module.exports = resolvers;