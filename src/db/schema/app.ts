
import { relations } from "drizzle-orm";
import { integer, pgTable, PgTable, timestamp, varchar } from "drizzle-orm/pg-core";

//Creating the timestamps for multiple usage
const timestamps = {
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().$onUpdate(()=>new Date()).notNull()

}


//Creating the departments table
export const departments = pgTable('departments',{
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    code: varchar('code',{length:50}).notNull().unique(),
    name: varchar('name',{length:255}).notNull().unique(),
    description: varchar('description', {length:255}),
    ...timestamps
});


//Creating the subjects table
export const subjects = pgTable('subjects',{
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    departmentId: integer('department_id').notNull().references(()=> departments.id,{onDelete: 'restrict'}),
    name: varchar('name',{length:255}).notNull().unique(),
        code: varchar('code',{length:50}).notNull().unique(),

    description: varchar('description', {length:255}),
    ...timestamps
});

//Creating the relations, this creates the relation between departments and subjects
//One department can have many subjects
export const departmentRelations = relations(departments, ({many})=>({subjects:many(subjects)}));

export const subjectsRelation = relations(subjects, ({one, many})=>(({departments: one(departments, {fields: [subjects.departmentId], references: [departments.id]})})));


//Let typescript know what we just did
//Your app types always stay in sync with the database
//Autogenerate types, based on our database schema, we dont have to define types manually
export type Department = typeof departments.$inferSelect;
export type NewDepartment = typeof departments.$inferInsert;

export type Subject = typeof subjects.$inferSelect;
export type NewSubject = typeof subjects.$inferInsert;