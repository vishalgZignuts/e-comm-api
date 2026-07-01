const express =  require('express');
const morgan = require('morgan');
const cors = require('cors');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');

//database connection
const  dbConnect  = require('./config/dbConnect');

//routes
const authRouter = require('./routes/authRoute');
const productRoute = require('./routes/productRoute');
const blogRoute = require('./routes/blogRoutes');
const productCategoryRoute = require('./routes/productCategoryRoute');
const blogCategoryRoute = require('./routes/blogCategoryRoute');
const brandRoute = require('./routes/brandRoute');
const couponRoute = require('./routes/couponRoute');

//middlewares
const { notFound, errorHandler } = require('./middlewares/errorHandler');



//express app
const app = express();

const dotenv = require('dotenv').config()

const PORT = process.env.PORT || 4000;


dbConnect();
app.use(morgan('dev'))
// var logger = morgan('combined')
app.use(express.json());
app.use(bodyParser .urlencoded({extended: false}) );
app.use(cookieParser())
app.use(cors())


app.use('/api/user', authRouter);
app.use('/api/product', productRoute);
app.use('/api/blog', blogRoute);
app.use('/api/category', productCategoryRoute);
app.use('/api/blog-category', blogCategoryRoute);
app.use('/api/brand', brandRoute);
app.use('/api/coupon', couponRoute);


app.use(notFound)
app.use(errorHandler)





app.listen(PORT, () => {
    console.log(`Server listening on ${PORT}`);
}) 