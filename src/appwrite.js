import { Client, TablesDB, ID, Query } from "appwrite"

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID
const TABLE_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID
const APPWRITE_ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT

const client = new Client()
    .setEndpoint(APPWRITE_ENDPOINT)
    .setProject(PROJECT_ID)

const database = new TablesDB(client)

export const updateSearchCount = async (searchTerm, movie) => {

    try {
        // Use Appwrite SDK to serach if Row exist in Databse
        const result = await database.listRows(DATABASE_ID, TABLE_ID, [
            Query.equal('searchTerm', searchTerm)
        ])

        // If it does , update the count
        if(result.rows.length > 0) {
            const row = result.rows[0]

            await database.updateRow(DATABASE_ID, TABLE_ID, row.$id, 
                {count: row.count + 1}
            )
        }
        // if it doesn't , create a new row
        else {
            await database.createRow(DATABASE_ID, TABLE_ID, ID.unique(), {
                 searchTerm: searchTerm,
                 count: 1,
                 poster_url: `https://image.tmdb.org/t/p/w500/${movie.poster_path}`,
                 movie_id: movie.id
            })
        }
    }catch(error) {
        console.log(error)   
    }
    
}


export const getTrendingMovies = async () => {
    try {
        const resultTrending = await database.listRows(DATABASE_ID, TABLE_ID, [
            Query.limit(5),
            Query.orderDesc("count")
        ])

        return resultTrending.rows
    } catch(error) {
        console.log(error)   
    }
}