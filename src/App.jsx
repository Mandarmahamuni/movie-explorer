import { useEffect, useState } from 'react'
import Search from './components/Search'
import Spinner from './components/Spinner'
import { MovieCard } from './components/MovieCard'
import {useDebounce} from "react-use";
import { getTrendingMovies, updateSearchCount } from './appwrite';
// import db from './appwrite';
// import { getRows } from './appwrite';

const API_BASE_URL = 'https://api.themoviedb.org/3/discover/movie'

const API_KEY = import.meta.env.VITE_TMDB_API_KEY

const API_OPTIONS = {
  method: 'GET',
  headers: {
    Accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  } 
}

const App = () => {

  const [searchTerm, setSearchTerm] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [movieList, setMovieList] = useState([])
  const [trendingMovies, setTrendingMovies] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [debouncedSerachTerm, setDebouncedSearchTerm] = useState('')


  // Debounce the search term input
  // By 500 milliseconds
  useDebounce(() => setDebouncedSearchTerm(searchTerm), 5000, [searchTerm]);

  const fetchMovies = async (query = '') => {
    setIsLoading(true)
    setErrorMessage('')


    try {
      const endpoint = query 
       ? `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query)}`
       : `${API_BASE_URL}?sort_by=popularity.desc`
      const response = await fetch(endpoint, API_OPTIONS)
      
      if(!response.ok) {
        throw new Error('Failed to fetch movies')
      }

      const data = await response.json()  
      
      console.log(data);
      
      
      if(data.Response == 'False') {
        setErrorMessage(data.Error)
        setMovieList([])
        return
      }

      setMovieList(data.results || []) 
      
      // console.log(db);
      // const movies = await getRows()
      // console.log(movies);
      
      
      if(query && data.results.length > 0) {
         await updateSearchCount(query, data.results[0])
      }
    } catch(error) {
        console.error(`Error Fetching Movies ${error}`)
        setErrorMessage('Error Fetching Movies.Try Again Letter !')
    }  finally {
        setIsLoading(false)
    } 
  }

  const loadTrendingMovies = async () => {
    try {
      const trendingMovies = await getTrendingMovies()
      setTrendingMovies(trendingMovies)
    } catch(error) {
      console.log(`Error Fetching Trending Movies ${error}`);
    }
  }

  useEffect(() => {
    fetchMovies(debouncedSerachTerm)
  }, [debouncedSerachTerm])

  useEffect(() => {
    loadTrendingMovies()
  }, [])



  return (
    <main>
      <div className='pattern' />

      <div className="wrapper">
         <header>
          <img src="hero.png" alt="" />
            <h1>Find <span className='text-gradient'>Movies</span> You'll Enjoy Without the Hassle</h1>
            <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
         </header>

        {trendingMovies.length > 0 && (
          <section className='trending'>
            <h2>Trending Movies</h2>
            <ul>
              {trendingMovies.map((movie, index) => (
                <li key={movie.$id}>
                  <p>{index + 1}</p>
                  <img src={movie.poster_url} alt="movie_poster" />
                </li>
              ))}
            </ul>
          </section>
        )
      }

         <section className='all-movies'>
            <h2>All Movies</h2>
            {isLoading ?  (
              <Spinner />
            ) : errorMessage ? (
              <p className='text-red-500'>{errorMessage}</p>
            )
             : (
              <ul>
                {movieList.map((movie)=> (
                    <MovieCard key={movie.id} movie={movie}/>
                ))}
              </ul>
            )
          }
         </section>
      </div>

    </main>
  )
}
export default App