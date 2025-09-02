
const express = require('express')
const app = express();
const {MongoClient, ObjectId} = require('mongodb')
const layout = require('express-ejs-layouts')
const port = 3000
let db;



//configuration start
//===========================================

// mongodb configuration
async function dbConnection(){
    const client = new MongoClient('mongodb+srv://ishratcsharp:2DjRht3YIrSOegGD@my-practice.mlnsyjn.mongodb.net/?retryWrites=true&w=majority&appName=my-practice')
      await client.connect()
    console.log('mongodb connected')
   db = client.db()
}
dbConnection()

//configuration end
//===========================================

//middlewear=================================

app.use(express.urlencoded({extended:true}))
app.set('view engine','ejs')
app.use(layout)


//Routes
//===========================================

// Route 1: home (views/index.ejs)
app.get('/', function(req, res){

    res.render('index')
})


// Rout 2: login button(views/index.ejs)

app.get('/login', function(req, res){

    res.render('user/login')
})

// Route: Main interface of note app (notes/index.ejs)

app.get('/mainInterface',async function(req,res){
    const noteItems = await db.collection('myNote').find().toArray()
    res.render('notes/index',{items:noteItems})
})

// Route 3 : login button (user/login.ejs)

app.post('/user/login', function(req, res){

    res.redirect('/mainInterface')
})

//create new note button(notes/index.ejs)

app.get('/notes/create',function(req,res)
{
    res.render('notes/create')
})

// Route: cancel button (notes/create.ejs)
app.get('/notes', function(req, res){

    res.redirect('/mainInterface')
})

// Route: save button (notes/crete.ejs)
app.post("/notes/create", async function(req, res){

   await db.collection('myNote').insertOne({title: req.body.title, body: req.body.detailsText})

  
    res.redirect('/mainInterface')
})

// Route: view button (notes/index.ejs)
app.get('/notes/:id/view', async function(req, res){

   const viewItem = await db.collection('myNote').findOne({_id: new ObjectId(req.params.id)})

   
   
    res.render('notes/view', {view: viewItem})
})

// Route: Edit button (notes/view.ejs)
app.get('/notes/:id/edit', async function(req, res){
    const id = req.params.id
  const editItem = await db.collection('myNote').findOne({_id: new ObjectId(id)})

        res.render('notes/edit', {editId: editItem})
})

// Route: Edit Note:: cancel button
app.get('/notes/:id', function(req, res){
      
        res.redirect(`/notes/${req.params.id}/view`)
}) 

// Route: Edit Note:: save button 
app.post('/notes/:id/edit', async function(req, res){
      const id = req.params.id
      const editTitle = req.body.title
      const editBody = req.body.body
    await db.collection('myNote').updateOne({_id: ObjectId.createFromHexString(id)},{$set: {title: editTitle, body:editBody, done: false }})

        res.redirect(`/notes/${req.params.id}/view`)
})

// Route: Mark as done 
app.post('/notes/:id/done', async function(req, res){
    const id = req.params.id

    await db.collection('myNote').updateOne({_id: new ObjectId(id)}, {$set: {done: true}})

    res.redirect(`/notes/${id}/view`)

})

// Route: delete
app.post('/notes/:id/delete', async function(req, res){
   const id = req.params.id
   await db.collection('myNote').deleteOne({_id: new ObjectId(id)})
    res.redirect('/mainInterface')

})




app.listen(port, function(){

    console.log(`server is running at port: ${port}`)
})
