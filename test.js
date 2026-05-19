// // let createTime = new Date().toLocaleDateString()

// // // var n = "2020111790900";
// // // console.log(n.replace(/(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/, "$1-$2-$3-$4-$5"));

// // //     var parts = date.split('-', 3);

// // //     console.log(parts)

// // //     let date = parts[0]

// // let parts = createTime.split('-', 3);

// // let partOneAddition = parts[0] + "" + parts[1] + "" + parts[2]
// // let uniqueCode = partOneAddition + '-' + 12 + '-' + 23
// // console.log('1-----', uniqueCode)
// // console.log('2-----', partOneAddition)


const CryptoJS = require('crypto-js')

console.log( CryptoJS.AES.encrypt('asim123', 'H+MbQeThWmZq4t7w9z$C&F)J@NcRfUjX').toString());


const nodeMailer = require('nodemailer');

nodeMailer.createTransport({
    host: 'smtp.office365.com',
    port: 587,
    // service: "Outlook365",
    // secure: true,
    auth: {
        user: 'welcome@nucoin.com.au', // generated ethereal user
        pass: '.)CTC{UNxA#c', // generated ethereal password
        // user: 'no-reply@nucoin.com.au', // generated ethereal user
        // pass: 'Kohhe%r5_3lw', // generated ethereal password
    },
    // tls: true
}).sendMail({ from: 'welcome@nucoin.com.au', to: 'zain.mustafaaa@gmail.com', html: '<h1>Hi</h1>', subject: 'Test Nodemailer' }, (err => {
    console.log(err)
}))