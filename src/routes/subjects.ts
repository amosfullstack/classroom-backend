import express from "express";
import {departments, subjects} from '../db/schema';
import {db} from '../db';
import { desc, getTableColumns,ilike,or, and,eq,sql, } from "drizzle-orm";

const router  = express();

//Get all subjects with optional search, filtering and pagination
router.get("/",async (req,res)=> {
    try{
       const { search, department, page = "1", limit = "10" } = req.query;
       const MAX_LIMIT = 100;
 
       const parsedPage = Number.parseInt(String(page), 10);
       const parsedLimit = Number.parseInt(String(limit), 10);
       const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
       const limitPerPage =
        Number.isFinite(parsedLimit) && parsedLimit > 0
           ? Math.min(parsedLimit, MAX_LIMIT)
           : 10;

       //How many records to skip to go to the next page
       const offset = (currentPage-1) * limitPerPage;

       //An array to store the filter conditions
       const filterConditions = []

       //If search query exists we want to filter it by subect name
       //Or subject code
       //or and ilike are from dizzle orm
       //match the thing that we have in search
       
       if(search){
        filterConditions.push(

            or(
                ilike(subjects.name, `%${search}`),
                ilike(subjects.code, `%${search}`)
            )
        );
       }

       //If departments filter exists, math the department name
       //Make sure to import the departments from our schema
       if(department){
        filterConditions.push(ilike(departments.name, `%{department}`));
       }

       //Combine all filters if they exists using the and operator
       //ad is coming from drizzle
       const whereClause = filterConditions.length>0? and (...filterConditions) : undefined;

       //Get the count of all the result from the page
       const countResult  = await db
       .select({count:sql<number>`count(*)`})
       .from(subjects)
       .leftJoin(departments, eq(subjects.departmentId, departments.id))
       .where(whereClause);

       const totalCount = countResult[0]?.count ?? 0;

       //Query the data, the subjects data as well as the department data
       const subjectList = await db
       .select({...getTableColumns(subjects), departmentId:{...getTableColumns(departments)}})
       .from(subjects).leftJoin(departments, eq(subjects.departmentId, departments.id))
       .where(whereClause).orderBy(desc(subjects.createdAt)).limit(limitPerPage).offset(offset);

       //Return the querid data
       res.status(200).json({
        data: subjectList,
        pagination:{
            page: currentPage,
            limit: limitPerPage,
            total: totalCount,
            totalPages: Math.ceil(totalCount/limitPerPage)
        }
       })

    }catch(e){
        console.error(`GET /subjects {e}`);
        res.status(500).json({error:"Failed to get subjects"});
    }
});

export default router;