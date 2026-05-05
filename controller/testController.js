exports.testFunction = (request, response)=>{
    response.send("Server is running.")
}

exports.greetings = (req, res) => {
    res.send({message:"Good Afternoon!!! Have a nice day..", success: true})
}