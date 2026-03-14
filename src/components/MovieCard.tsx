import type { MovieSearchResult } from '../types'

interface MovieCardProps {
  movie: MovieSearchResult
  onClick: () => void
}

const MovieCard = ({ movie, onClick }: MovieCardProps) => {
  const posterSrc = movie.Poster !== 'N/A'
    ? movie.Poster
    : 'https://placehold.co/300x450?text=Sin+imagen'

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ver detalles de ${movie.Title} (${movie.Year})`}
      className="group flex flex-col w-full rounded-xl overflow-hidden border border-gray-700/50 bg-gray-800 shadow-md hover:-translate-y-1 hover:shadow-lg hover:border-indigo-500/60 transition-all duration-200 cursor-pointer text-left"
    >
      <img
        src={posterSrc}
        alt={`Poster de ${movie.Title}`}
        className="w-full aspect-[2/3] object-cover"
        onError={(e) => {
          e.currentTarget.src = 'https://placehold.co/300x450?text=Sin+imagen'
        }}
      />
      <div className="px-3 pb-3 pt-2">
        <p className="text-sm font-semibold leading-snug text-white group-hover:text-indigo-300 transition-colors duration-200 line-clamp-2">
          {movie.Title}
        </p>
        <p className="mt-1 text-xs text-gray-400">{movie.Year}</p>
      </div>
    </button>
  )
}

export default MovieCard
