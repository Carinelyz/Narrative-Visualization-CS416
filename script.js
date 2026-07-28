console.log("JavaScript is running");

let currentScene=1;
let schools;


d3.csv("data.csv")
.then(function(data){
    data.forEach(d => {
        d.attendance = +d["Average Student Attendance"].replace("%","");
        d.safety = +d["Safety Score"];
    });
    schools = data;
    updateScene();
    

    
}).catch(function(error){
    console.log(error);
});

function updateScene(){
    d3.select('#chart').html("");
    if (currentScene === 1) {
        scene1();
    } else if (currentScene === 2) {
        scene2();
    } else if (currentScene === 3) {
        scene3();
    }
}

d3.select("#next").on("click", function() {
    if (currentScene < 3) {
        currentScene++;
        updateScene()
    }
});

d3.select("#prev").on("click", function() {
    if (currentScene > 1) {
        currentScene--;
        updateScene();
    }
});


function scene1(){
    d3.select("#scene-title").text("Scene 1: Overview of Chicago Schools Classifed by Community Areas");
    
    

    let svg = d3.select("#chart").append("svg").attr("width",900).attr("height",530);
    svg.append("text").attr("x",10).attr("y",50).attr("font-size","14px").attr("fill","gray").text("Hover over bars for details");

    let communityCount = d3.rollups(schools, v => v.length, d => d["Community Area Name"]);


    let data = communityCount.map(d => ({community: d[0], count: d[1] }));

    data.sort((a,b)=>b.count-a.count);

    data = data.slice(0,15);

    let x = d3.scaleBand().domain(data.map(d=>d.community)).range([80,850]).padding(0.2);


    let y = d3.scaleLinear().domain([0,d3.max(data,d=>d.count)]).range([420,80]);

    svg.selectAll("rect").data(data).enter().append("rect")
    .attr("x",d=>x(d.community)).attr("y",d=>y(d.count)).attr("width",x.bandwidth())
    .attr("height",d=>420-y(d.count))
    .attr("fill",(d,i)=> i===0 ? "steelblue" : "steelblue")
    .on("mouseover", function(event,d){
        d3.select(this).attr("fill","pink");
        svg.append("text").attr("id","tooltip").attr("x",500).attr("y",100).attr("font-size","18px").text(`${d.community}: ${d.count} schools`);})
    .on("mouseout", function(){
        d3.select(this).attr("fill","steelblue");
        svg.select("#tooltip").remove();});

    svg.append("g").attr("transform","translate(0,420)").call(d3.axisBottom(x)).selectAll("text").attr("transform","rotate(-40)").style("text-anchor","end");
    svg.append("g").attr("transform","translate(80,0)").call(d3.axisLeft(y));

    svg.append("text").attr("x",400).attr("y",520).text("Community Area");

    svg.append("text").attr("transform","rotate(-90)").attr("x",-300).attr("y",30).text("Number of Schools");

    let annotation = svg.append("text")
    .attr("x",400)
    .attr("y",50)
    .attr("font-size","16px");


    annotation.append("tspan").attr("x",380).attr("dy","0em")
    .text("Some communities contain significantly more CPS schools than others. This");


    annotation.append("tspan").attr("x",380).attr("dy","1.5em")
    .text("visualization shows the first 15 communities with the largest number of schools.");

    let annotations = [
    {note: {
        title: "Area with Most Schools",
        label: `${data[0].community.charAt(0)}${data[0].community.slice(1).toLowerCase()}: ${data[0].count} schools`,
        wrap: 300
        },
        x: x(data[0].community) + x.bandwidth()/2,
        y: y(data[0].count),
        dy: -1,
        dx: 160
    }
    ];


    let makeAnnotations = d3.annotation().type(d3.annotationLabel).annotations(annotations)
    .accessors({
        x: d=>d.x,
        y: d=>d.y
    });

    svg.append("g").attr("class","annotation-group").call(makeAnnotations);
    svg.select(".annotation-note-title").style("font-size","16px").style("white-space","nowrap");

}



function scene2(){
    d3.select("#scene-title").text("Scene 2: Safety Score and Student Attendance");

    let svg=d3.select("#chart").append('svg').attr('width', 800).attr("height", 500);
    svg.append("text").attr("x",5).attr("y",30).attr("font-size","14px").attr("fill","gray").text("Hover over bars for details");

    let cleanData = schools.filter(d =>d["Safety Score"] !== "" && d["Average Student Attendance"] !== "" && !isNaN(+d["Safety Score"]) && !isNaN(+d["Average Student Attendance"].replace("%",""))
    );


    cleanData.forEach(d => {d.instruction = +d["Safety Score"];d.attendance = +d["Average Student Attendance"].replace("%","");});

    let x = d3.scaleLinear().domain([d3.min(cleanData, d => d.instruction),d3.max(cleanData, d => d.instruction)]).range([50,750]);


    let y = d3.scaleLinear().domain([d3.min(cleanData, d => d.attendance),d3.max(cleanData, d => d.attendance)]).range([450,50]);


    svg.selectAll("circle").data(cleanData).enter().append("circle")
    .attr("cx",d=>x(d.safety)).attr("cy",d=>y(d.attendance)).attr("r",5)
    .attr("fill",(d,i)=>d3.interpolateRainbow(i/cleanData.length))
    .attr("opacity",0.7)
    .on("mouseover", function(event,d){
        d3.select(this).attr("r",8).attr("stroke","#2ca02c");

        svg.append("rect").attr("id","tooltip-bg").attr("x",290)
        .attr("y",70).attr("width",500).attr("height",90)
        .attr("fill","white").attr("stroke","gray").attr("rx",5);
        let tooltip = svg.append("text").attr("id","tooltip").attr("x",300)
        .attr("y",100).attr("font-size","16px");
        
        tooltip.append("tspan").attr("x",300).attr("dy","0em")
        .text(`School: ${d["Name of School"]}`);


        tooltip.append("tspan").attr("x",300).attr("dy","1.5em")
        .text(`Safety Score: ${d.safety}`);


        tooltip.append("tspan").attr("x",300).attr("dy","1.5em")
        .text(`Attendance: ${d.attendance}%`);
    }).on("mouseout", function(){
        d3.select(this).attr("r",5)
        .attr("stroke","none");
        svg.select("#tooltip").remove();
        svg.select("#tooltip-bg").remove();
    });

    svg.append("g").attr("transform","translate(0,450)").call(d3.axisBottom(x));
    svg.append("g").attr("transform","translate(50,0)").call(d3.axisLeft(y));

    svg.append("text").attr("x",350).attr("y",490).text("Safety Score");
    svg.append("text").attr("transform","rotate(-90)").attr("x",-350).attr("y",20).text("Average Student Attendance (%)");

    let annotation = svg.append("text").attr("x",200).attr("y",35).attr("font-size","16px");

    annotation.append("tspan").attr("x",170).attr("dy","-1em")
    .text("Most schools maintain high attendance across various safety scores; Safety score alone does");

    annotation.append("tspan").attr("x",170).attr("dy","1em").text("not explain large attendance differences though with small tendancy of positive correlation.");
    //annotation.append("tspan").attr("x",200).attr("dy","1.5em").text(" of positive correlation");
}


function scene3(){
    d3.select("#scene-title").text("Scene 3: School Distribution Across Police Districts Within Communities");

    let svg = d3.select("#chart").append("svg").attr("width",900).attr("height",550);

    svg.append("text").attr("x",10).attr("y",50).attr("font-size","14px").attr("fill","gray").text("Hover over bars for details");
    let nestedData = d3.rollups(schools,
        v => d3.rollups(
            v,
            values => values.length,
            d => d["Police District"]
        ),
        d => d["Community Area Name"]
    );

    let data = nestedData.map(d=>{
        let total = d3.sum(
            d[1],
            x=>x[1]
        );
        return {
            community:d[0],
            total:total,
            districts:d[1].map(x=>({
                district:x[0],
                count:x[1]
            }))
        };
    });
    data = data.filter(d=>d.community);
    data.sort((a,b)=>b.total-a.total);
    data = data.slice(0,10);
    let districts = [...new Set(data.flatMap(d=>d.districts.map(x=>x.district)))];
    let x = d3.scaleBand().domain(data.map(d=>d.community)).range([80,850]).padding(0.2);
    let y = d3.scaleLinear().domain([0,d3.max(data,d=>d.total)]).range([450,80]);
    let color = d3.scaleOrdinal().domain(districts).range(d3.schemeCategory10);

    data.forEach(d=>{let currentY = 0;d.districts.forEach(item=>{svg.append("rect").attr("x",x(d.community))
    .attr("y",y(currentY + item.count)).attr("width",x.bandwidth())
    .attr("height",y(currentY)-y(currentY+item.count))
    .attr("fill",color(item.district))
    .on("mouseover",function(){d3.select(this).attr("opacity",0.7);
    svg.append("text").attr("id","tooltip").attr("x",520)
    .attr("y",90).attr("font-size","16px")
    .text(`${d.community}, District ${item.district}: ${item.count} schools`);})
    .on("mouseout",function(){
        d3.select(this)
        .attr("opacity",1);
        svg.select("#tooltip").remove();
    });
    currentY += item.count;});
    });

    svg.append("g").attr("transform","translate(0,450)").call(d3.axisBottom(x))
    .selectAll("text").attr("transform","rotate(-40)").style("text-anchor","end");

    svg.append("g").attr("transform","translate(80,0)").call(d3.axisLeft(y));
    svg.append("text").attr("x",350).attr("y",540).text("Community Area");
    svg.append("text").attr("transform","rotate(-90)").attr("x",-280)
    .attr("y",20).text("Number of Schools");
    
    let annotation = svg.append("text").attr("x",220).attr("y",50).attr("font-size","16px");

    annotation.append("tspan").attr("x",220).attr("dy","0em")
    .text("School distribution differs across communities and police districts.Some districts contain a larger");

    annotation.append("tspan").attr("x",220).attr("dy","1.5em")
    .text("concentration of CPS schools.");
}