/* eslint-disable react/prop-types */
import { createContext, useState} from "react";
import { API_URL } from "./config";
import { clearStats, loadStats } from "./lib/clientCache";
import NoticeDialog from "./components/NoticeDialog/NoticeDialog";
// import leetcode from "../../backend/platform-services/src/models/leetcode";
// import { useGoogleLogin } from '@react-oauth/google';
// import {jwtDecode} from 'jwt-decode';

export const GlobalContext = createContext(null);

const GlobalState = ({ children }) => {
    const [loggedIn, setLoggedIn] = useState(false); 
    // const [userDetails,setUserDetails]=useState(null);

    const [totalProblemsSolved, setTotalProblemsSolved] = useState(0);
    const [accessToken,setAccessToken]=useState(null);
    const [userInfo, setUserInfo] = useState(null)
    const [loading, setLoading] = useState(true)
    const [rightPaneLoading, setRightPaneLoading] = useState({})
    const [notice, setNotice] = useState(null)
    const [redirectionPath,setRedirectionPath]=useState('dashboard');
    const [selectedPlatform, setSelectedPlatform] = useState("overall");
    const [sideBar, setSideBar] = useState(false);
    const [platformNameToDisplay,setPlatformNameToDisplay]=useState('Overall Coding Stats')
    const [data,setData]=useState(null);
    const [badges, setBadges] = useState([])
    const [submissionCalendar, setSubmissionCalendar] = useState([])
    const [topicWiseAnalysisData, setTopicWiseAnalysisData] = useState([])
    const [totalQSolved,setTotalQSolved]=useState(null);
    const [totalActiveDays, setTotalActiveDays] = useState(null);
    const [longestStreak, setLongestStreak] = useState(null);
    const [totalSubmission, setTotalSubmission] = useState(null);
    const [currentStreak, setCurrentStreak] = useState(null);
    const [difficultyWiseAnalysis, setDifficultyWiseAnalysis] = useState([]);
    const [languageWiseAnalysis, setlanguageWiseAnalysis] = useState([]);
    const [platformDetailsofUser, setPlatformDetailsofUser] = useState([])
    const [codeforcesContestDetails, setcodeforcesContestDetails] = useState([]);
    const [codechefContestDetails, setcodechefContestDetails] = useState([]);



    const handlePlatformSelection = (name) => {
        setSelectedPlatform(name);
        setPlatformNameToDisplay(name);
    };

    const handleSideBar = () => {
        setSideBar(!sideBar);
    };

    async function fetchSubmissions(activeYears, handle, requestType) {
        const promises = activeYears.map(year =>
            fetch(`${API_URL}/api/gfg-user/submission/${year}/${handle}/${requestType}`)
                .then(res => res.json())
        );
    
        const results = await Promise.all(promises);
        console.log(results);
        return results;
    }

    const postDataToDB=async(platformname,username)=>{
        if (!username?.trim()) {
            setNotice({
                status: "error",
                title: "Username required",
                message: `Enter a public ${platformname} username before saving.`,
            });
            return;
        }

        setRightPaneLoading((prev=>({...prev,[platformname]:true})));
        setNotice({
            status: "loading",
            title: `Saving ${platformname}`,
            message: "Fetching public stats and storing them on your dashboard.",
        });

        try{

        if(platformname.toLowerCase().trim()==="codeforces"){
            console.log("posting codeforces data to database");

            const codeforcesRes1=await fetch(`https://codeforces.com/api/user.status?handle=${username}`)

           
           if(codeforcesRes1.ok){
            const codeforcesData1=await codeforcesRes1.json();
            console.log((codeforcesData1));

            let totalProblemsSolved=0;
            let totalProblemMap=new Map();
            let totalSubmissions=0;
            let topicWiseMap=new Map();
            let submissionCalendarMap=new Map();
            let languagesMap=new Map();


            const dataToProcess=codeforcesData1?.result;

            function incrementKey(map,key){
                if(!map.has(key)){
                    map.set(key,0);
                }
                map.set(key,map.get(key)+1);
            }

            dataToProcess.map((data)=>{
                const problemName=data?.problem?.name;
                // console.log(problemName);
                totalSubmissions+=1;
                if(data?.verdict==="OK"){
                    const timestamp=data?.creationTimeSeconds;
                    console.log(timestamp)
                    const date=new Date(timestamp*1000).toISOString();
                    console.log(date)
                    incrementKey(submissionCalendarMap,date.split("T")[0]);
                    
                }

                if(data?.verdict==="OK" && !totalProblemMap.has(problemName) ){
                    totalProblemsSolved+=1;
                    totalProblemMap.set(problemName);
                    // console.log(data?.programmingLanguage);
                    let languageName=data?.programmingLanguage;
                    if(languageName.substring(0,3)==="C++"||languageName.substring(0,8)==="GNU C++" ){
                        languageName="C++"
                    }
                    incrementKey(languagesMap,languageName);
                    data?.problem?.tags.map((topic)=>{
                        incrementKey(topicWiseMap,topic);
                    })

                }

            })

            console.log(topicWiseMap)

            // console.log("converting to array",Array.from(topicWiseMap));

             
            let topicWiseQSolved = [];

            const topicWiseArray = Array.from(topicWiseMap);
            
            topicWiseQSolved.push({
                categoryName: "intermediate",
                topics: topicWiseArray.map(mapData => ({
                    topicName: mapData[0],
                    problemCount: mapData[1]
                }))
            });
            
            // console.log(topicWiseQSolved);
            
            console.log("topicWiseQSolved:", topicWiseQSolved);
            console.log("totalProblems",totalProblemsSolved);
            console.log("totalSubmissions",totalSubmissions);
            console.log("langaugeMap",languagesMap);
            console.log("submissionCalendarmap",submissionCalendarMap);
            const languagesSolved=Array.from(languagesMap).map((data)=>{
               
                return({
                    languageName:data[0],
                    problemsSolved:data[1]
                })
            })
            let largestStreak=0;
            let tempStreak=0;
            let prevDate=null;
            console.log("prevDate",prevDate)
            const submissionCalendar=Array.from(submissionCalendarMap).map((data)=>{
                return(
                   { date:data[0],
                     count:data[1]
                    }
                )
            })
            submissionCalendar.forEach((data)=>{
                // console.log(data.date," ",prevDate);

                if(prevDate===null || (Math.abs(new Date(data.date)-new Date(prevDate)))/24*60*60*1000===1){
                    tempStreak+=1;
                }
                else{
                    largestStreak=Math.max(tempStreak,largestStreak);
                    tempStreak=0
                }
                prevDate=data.date;
            })

            console.log("largestStreak",largestStreak)
            

            // console.log("not a map",submissionCalendar)
            const totalActiveDays=submissionCalendar.length;
            console.log("totalActiveDays",totalActiveDays);

            const dataToPost={
                username,
                totalProblemsSolved,
                submissionCalendar,
                topicWiseQSolved,
                languagesSolved,
                totalActiveDays,
                largestStreak

            }

            const postRes=await fetch(`${API_URL}/api/platform/postcodeforcesdata`,{
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({
                    username,
                    codeforcesDetails:dataToPost
                })
            })
            console.log(postRes);

            
            }

            

            const codeforcesRes2=await fetch(`https://codeforces.com/api/user.rating?handle=${username}`)

            if(codeforcesRes2.ok){
                const codeforcesData=await codeforcesRes2.json();
                console.log("codeforces data2",codeforcesData);
                let totalContestParticipated=0;
                

                const contestDetails=codeforcesData?.result.map((data)=>{
                    totalContestParticipated+=1;
                    return (
                        {contestName:data.contestName,rank:data.rank,rating:data.newRating}
                    )
                });

                console.log(contestDetails);
                console.log(totalContestParticipated);
                const dataToPost={
                    contestDetails
                }

                const postRes=await fetch(`${API_URL}/api/platform/postcodeforcesdata`,{
                    method:'POST',
                    headers:{'Content-Type':'application/json'},
                    body:JSON.stringify({
                        username,
                        codeforcesDetails:dataToPost
                    })
                })
                console.log(postRes);

            }
            clearStats(platformname);
        }

        const extra = { codechef: "codechef", atcoder: "atcoder", hackerrank: "hackerrank" }[platformname.toLowerCase().trim()];
        if (extra) {
            const lookup = await fetch(`${API_URL}/api/platform-lookup/${extra}/${encodeURIComponent(username.trim())}`);
            const details = await lookup.json().catch(() => ({}));
            if (!lookup.ok) {
                setNotice({
                    status: "error",
                    title: `${platformname} was not saved`,
                    message: details.message || `No public ${platformname} profile was found.`,
                });
                return;
            }
            const postRes = await fetch(`${API_URL}/api/platform/post${extra}data`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: details.username, details }),
            });
            if (!postRes.ok) {
                setNotice({
                    status: "error",
                    title: `Could not save ${platformname}`,
                    message: "The profile was found, but the stats could not be stored.",
                });
                return;
            }
            username = details.username;
            clearStats(platformname);
        }

        // fetching leetcode data---------    fetching leetcode data--------- fetching leetcode data---------    fetching leetcode data---------
        if(platformname.toLowerCase()==='leetcode'){
        console.log("posting  leetcode data to databse");
        // const username='iheretocode';
        const res=await fetch(`${API_URL}/scrape/leetcode?username=${username}`,{
          method:'GET',
          headers:{'Content-Type':'application/json'}
        })

        if(res.ok){
            const response=await res.json();
            console.log(response);
            if(!response?.userPublicProfile?.matchedUser){
                setNotice({
                    status: "error",
                    title: "LeetCode user not found",
                    message: `No public profile exists for ${username}.`,
                });
                return;
            }

            // const platformName=response?.platformName;
            const userLanguageStats = response?.languageStats?.matchedUser?.languageProblemCount || [];
            const QSolved = response?.userProblemsSolved?.matchedUser?.submitStatsGlobal?.acSubmissionNum || [];
            const topicCategory = response?.skillStats?.matchedUser?.tagProblemCounts || {};
            const badges = response?.userBadges?.matchedUser?.badges || [];
            const userSubmissionCalendar = JSON.parse(response?.userProfileCalendar?.matchedUser?.userCalendar?.submissionCalendar || '{}');
            const largestStreak=response?.userProfileCalendar?.matchedUser?.userCalendar?.streak;
            const username=response?.userPublicProfile?.matchedUser?.username.toLowerCase();
            const totalActiveDays=response?.userProfileCalendar?.matchedUser?.userCalendar?.totalActiveDays;
            // const activeYears=response?.userProfileCalendar?.matchedUser?.userCalendar?.activeYears;
            
            console.log(userLanguageStats);
            const dataToPost={
                username,
                largestStreak,
                languagesSolved:userLanguageStats.map(language => ({
                    languageName: language.languageName,
                    problemsSolved: language.problemsSolved
                })),
                totalQSolved:QSolved.map((data)=>({
                    QCategory:data.difficulty,
                    QCounts:data.count

                })),
                totalProblemsSolved:response?.userProblemsSolved?.matchedUser?.submitStatsGlobal?.acSubmissionNum[0].count,
                topicWiseQSolved: Object.keys(topicCategory).map(category => ({
                    categoryName: category,
                    topics: topicCategory[category].map(data => ({
                        topicName: data.tagName,
                        problemCount: data.problemsSolved
                    }))
                })),
                badges:badges.map((data)=>({
                    badgeLink:data.icon,
                    badgeName:data.displayName,
                    badgeDate: new Date(data.creationDate).toISOString().split('T')[0]
                })),
                submissionCalendar:Object.entries(userSubmissionCalendar).map(([timestamps,count])=>({
                    date:new Date(Number(timestamps)*1000).toISOString().split('T')[0],
                    count
                })),
                totalActiveDays 
            }
            const postRes=await fetch(`${API_URL}/api/platform/postleetcodedata`,{
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({
                    username,
                    leetcodeDetails:dataToPost
                })
            })

            if(postRes.ok){
                sessionStorage.setItem('platformDetails',JSON.stringify({leetcodeDetails:dataToPost}))
            }
            else{
                setNotice({
                    status: "error",
                    title: "Could not save LeetCode",
                    message: "The profile was found, but the stats could not be stored.",
                });
                return;
            }

        }
        else{
            setNotice({
                status: "error",
                title: "Could not reach LeetCode",
                message: "The profile lookup failed. Try again in a moment.",
            });
            return
        }
        
       }

    if(platformname.toLowerCase()==='geeksforgeeks'){
            
        console.log("fetching geeksforgeeks data from db");
        try{

        const res = await fetch(`${API_URL}/api/gfg-user/${encodeURIComponent(username)}`);

        if(res.ok){
        const data=await res.json();
        console.log(data);
        const userRes=data?.pageProps;

        const createdDate=userRes?.userInfo?.created_date;
        const createdYear=new Date(createdDate).getFullYear();
        const currentYear=new Date().getFullYear();
        const startYear = Number.isFinite(createdYear) ? createdYear : currentYear;

       const activeYears=[];
       for(let year=startYear; year<=currentYear; year++){
            activeYears.push(year);
       }

        const handle=username;
        const requestType='getYearwiseUserSubmissions';

        const submissionRes=await fetchSubmissions(activeYears,handle,requestType);
        
        console.log("submission Res",submissionRes);

        const submissionCalendar = submissionRes.flatMap(data => data.result || []);

        const calendar=submissionCalendar.flatMap((data)=>Object.entries(data || {}));
        // GFG's own "count" is submissions, so days are counted here.
        const totalActiveDays=calendar.length;
        console.log(calendar)

        const languages = String(data?.pageProps?.languages || "")
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
        const submissionsInfo = data?.pageProps?.userSubmissionsInfo || {};

        const response={
                username:username,
                largestStreak:data?.pageProps?.userInfo?.pod_solved_longest_streak,
                totalActiveDays,
                submissionCalendar:(calendar).map((data)=>({
                    date:data[0],
                    count:data[1]
                })),
                totalProblemsSolved:data?.pageProps?.userInfo?.total_problems_solved,
                languagesSolved:languages,
                totalQSolved:Object.entries(submissionsInfo).map(([category,problem])=>({
                    QCategory:category,
                    QCounts:Object.keys(problem || {}).length
                }))
        }

        // console.log("resoonse is",response)
        try{
        const postRes=await fetch(`${API_URL}/api/platform/postgfgdata`,{
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({
                username,
                GFGDetails:response
            })
        })

        if(postRes.ok){
            sessionStorage.setItem('platformDetails',JSON.stringify({GFGDetails:response}))
        }
        else{
            setNotice({
                status: "error",
                title: "Could not save GeeksforGeeks",
                message: "The profile was found, but the stats could not be stored.",
            });
            return;
        }
        }catch(e){
            console.log(e)
            setNotice({
                status: "error",
                title: "Could not save GeeksforGeeks",
                message: "The profile was found, but the stats could not be stored.",
            });
            return
        }

    }
    else{
        setNotice({
            status: "error",
            title: "Could not reach GeeksforGeeks",
            message: "The profile lookup failed. Check the username and try again.",
        });
        return
    }

}catch(e){
    console.log(e)
    setNotice({
        status: "error",
        title: "Could not save GeeksforGeeks",
        message: "Something went wrong while fetching this profile.",
    });
    return
}
}
//posting coding ninjas data from api
    if(platformname.toLowerCase().trim()==='coding ninjas'){
        console.log("posting coding ninjas data from api to database");
        try{
            // const username='9av_neet';
            const res = await fetch(`${API_URL}/api/ninja-user/${username}`);
            if(res.ok){
            const data=await res.json();
            console.log(data);

            const calendar=data.contributionData?.data?.contribution_map;
            // console.log("calendar length:")
            // console.log(calendar)
            // console.log(Object.keys(calendar));
            // console.log(Object.keys(calendar).length);
            const masterLink='https://files.codingninjas.in/sensei-30761.svg';
            const achiverLink='https://files.codingninjas.in/ronin-30759.svg';
            const specialistLink='https://files.codingninjas.in/samurai-30760.svg';
            const badgesHash=data?.data?.data?.dsa_domain_data?.badges_hash;
            
            let badges = [];

            Object.keys(badgesHash).forEach((category) => {
                Object.keys(badgesHash[category]).forEach((type) => {
                    let badgeName = Object.values(badgesHash[category][type]);
                    let badgeLink = "";
                    badgeName.forEach((individualBadgeName)=>{
                        if (category === "achiever") badgeLink = achiverLink;
                        if (category === "master") badgeLink = masterLink;
                        if (category === "specialist") badgeLink = specialistLink;
            
                        badges.push({ badgeName:`${category}-${individualBadgeName}`, badgeLink });
                    })
            
                    
                });
            });
            
            console.log(badges);
            // console.log(badgeName)
            // console.log(collectBadges)

            const dataToPost={
                username,
                totalActiveDays:Object.keys(calendar).length,
                largestStreak:data.contributionData?.data?.longest_streak,
                totalQSolved:data?.data?.data?.dsa_domain_data?.problem_count_data?.difficulty_data.map((data)=>({
                    QCategory:data.level,
                    QCounts:data.count

                })),
                totalProblemsSolved:data?.data?.data?.dsa_domain_data?.problem_count_data?.total_count,
                badges,
                submissionCalendar:Object.keys(calendar || {}).map((keys)=>({
                    date:keys,
                    count:calendar[keys]?.total ||0
                }))
            }
            await fetch(`${API_URL}/api/platform/postcodingninjasdata`,{
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify({
                    username,
                    dataToPost
                })
            })

            }  
            
        }
        catch(e){
            console.log('Unknown error occured',e);
            setNotice({
                status: "error",
                title: "Could not save Coding Ninjas",
                message: "Something went wrong while fetching this profile.",
            });
            return 
        }


    
}   

    console.log("before updating ",userInfo)
    console.log(userInfo?.userData?.username)
    console.log(userInfo)

    const updateUserRes=await fetch(`${API_URL}/api/user/updateUserPlatformDetails`,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        credentials:"include",
        body:JSON.stringify({
            
            username:userInfo?.userData?.username,
            dataToUpdate:{
                platformname,
                username
            }
        })
        
    })

    const updatedData=await updateUserRes.json();
    console.log(updatedData)
    const userData=updatedData
    if(updateUserRes.ok){
    sessionStorage.setItem('userInfo',JSON.stringify(userData));
    clearStats(platformname);
    setUserInfo(updatedData)
    setNotice({
        status: "success",
        title: `${platformname} saved`,
        message: "The dashboard will use these stats.",
    });
}   else{
    setNotice({
        status: "error",
        title: "Could not update your profile",
        message: "The platform stats were fetched, but they could not be attached to your account.",
    });
}
}
catch(e){
    setNotice({
        status: "error",
        title: `Could not save ${platformname}`,
        message: "Something went wrong while fetching this profile.",
    });
  }
  finally{
    setRightPaneLoading((prev=>({...prev,[platformname]:false})));
    if(window.location.pathname==="/dashboard"){
        const shown=userInfo?.userData?.platformDetails?.find((item)=>item.platformName===selectedPlatform);
        await fetchDataFromDB(selectedPlatform,shown?.platformUsername);
    }
  }



 }

//   fetching data from databse to display on the dashboard
//   fetching data from databse to display on the dashboard
//   fetching data from databse to display on the dashboard
//   fetching data from databse to display on the dashboard

//   fetching data from databse to display on the dashboard
//   fetching data from databse to display on the dashboard

//   fetching data from databse to display on the dashboard



const loadSavedStats=async(name,username)=>{
    const data=await loadStats(name,username);
    if(!data) throw new Error(`No ${name} stats are saved yet. Use the refresh button next to the platform.`);
    return data;
}

const fetchDataFromDB=async(name,username)=>{
    console.log("fetching data from databse to display on dashboard");
    setRightPaneLoading(true);
    try{
    
   
        if (name === 'overall') {
            let overallBadges = [];
            let dateSet = new Set();
            let overallSubmissionCalendar = [];
            let overallTotalProblemsSolved = 0;
            let overallContestDetails = [];
            const userPlatformDetails = userInfo?.userData?.platformDetails || [];
            let overallDifficultywiseAnalysis = [];
            const allCalendar = [];
            let overallTopicwiseAnalysisData = [];
        
            console.log('platform details');
            console.log(userPlatformDetails);
        
            const failed = [];
            const loaded = await Promise.all(
                userPlatformDetails.map((item) =>
                    loadStats(item.platformName, item.platformUsername).catch((error) => {
                        console.error(`Stats for ${item.platformName} failed to load:`, error);
                        failed.push(item.platformName);
                        return null;
                    })
                )
            );
            if (failed.length) {
                setNotice({
                    status: "error",
                    title: "Some stats are missing",
                    message: `${failed.join(", ")} did not load, so these totals are incomplete. Try again in a few minutes.`,
                });
            }
            setcodeforcesContestDetails([]);

            for (const [index, data] of userPlatformDetails.entries()) {
                const userPlatform = data.platformName.toLowerCase();
                const urlResData = loaded[index];

                if (urlResData) {
                    const fetchedData = urlResData?.data;
        
                    overallBadges = [...overallBadges, ...(fetchedData?.badges || [])];
                    const calendar = fetchedData?.submissionCalendar || [];
        
                    if (userPlatform === 'codeforces' || ((userPlatform === 'codechef' || userPlatform === 'atcoder') && !(overallContestDetails.length))) {
                        if (fetchedData?.contestDetails?.length) {
                            overallContestDetails = fetchedData.contestDetails;
                            setcodeforcesContestDetails(fetchedData.contestDetails);
                        }
                    }
                    if (userPlatform === 'codechef') {
                        setcodechefContestDetails(fetchedData?.contestDetails || []);
                    }
        
                    allCalendar.push(calendar);
        
                    calendar.forEach((data) => {
                        dateSet.add(data.date);
                    });
        
                    overallTopicwiseAnalysisData = [
                        ...overallTopicwiseAnalysisData,
                        ...(fetchedData?.topicWiseQSolved || [])
                    ];
        
                    overallDifficultywiseAnalysis = [
                        ...overallDifficultywiseAnalysis,
                        ...(fetchedData?.totalQSolved || [])
                    ];
        
                    overallTotalProblemsSolved += fetchedData.totalProblemsSolved || 0;
                }
            }
        
            console.log('single', allCalendar);
        
            // Construct overallSubmissionCalendar
            overallSubmissionCalendar = Array.from(dateSet).map((date) => {
                let total = 0;
        
                for (const calendar of allCalendar) {
                    total += calendar
                        .filter((data) => data.date === date)
                        .reduce((sum, data) => sum + data.count, 0);
                }
        
                return { date, count: total };
            });
        
            console.log('overallbadges', overallBadges);
            console.log('overallDifficultywiseAnalysis', overallDifficultywiseAnalysis);
        
            setBadges(overallBadges);
            // A day with activity on two platforms is still one day.
            setTotalActiveDays(new Set(overallSubmissionCalendar.filter((day) => day.count > 0).map((day) => day.date.slice(0, 10))).size);
            setTotalProblemsSolved(overallTotalProblemsSolved);
            setSubmissionCalendar(overallSubmissionCalendar);
            setTopicWiseAnalysisData(overallTopicwiseAnalysisData);
        
            // Merge difficulty-wise data
            const mergedDifficultywise = overallDifficultywiseAnalysis.reduce((acc, { QCategory, QCounts }) => {
                if (QCategory === 'Moderate') QCategory = 'Medium';
                if (QCategory === 'School' || QCategory === 'Basic') QCategory = 'Easy';
        
                if (!acc[QCategory]) {
                    acc[QCategory] = { QCategory, QCounts };
                } else {
                    acc[QCategory].QCounts += QCounts;
                }
                return acc;
            }, {});
        
            console.log('mergedDifficultywise', mergedDifficultywise);
            setDifficultyWiseAnalysis(Object.values(mergedDifficultywise));
        
            // Sort calendar by date
            overallSubmissionCalendar.sort(
                (a, b) => new Date(a.date) - new Date(b.date)
            );
        
            // Longest run of consecutive active days across every platform
            let longestRun = 0;
            let run = 0;
            overallSubmissionCalendar.forEach(({ date, count }, i) => {
                const gap = i > 0 ? (new Date(date) - new Date(overallSubmissionCalendar[i - 1].date)) / (1000 * 60 * 60 * 24) : 0;
                run = count > 0 ? (gap === 1 ? run + 1 : 1) : 0;
                longestRun = Math.max(longestRun, run);
            });
            setLongestStreak(longestRun);

            // Calculate current streak
            let currentStreak = 0;
            const todayStr = new Date().toISOString().split('T')[0];
        
            for (let i = overallSubmissionCalendar.length - 1; i >= 0; i--) {
                const currentDate = overallSubmissionCalendar[i].date;
                const current = new Date(currentDate);
                const next = i < overallSubmissionCalendar.length - 1
                    ? new Date(overallSubmissionCalendar[i + 1].date)
                    : null;
        
                if (
                    (i === overallSubmissionCalendar.length - 1 && currentDate === todayStr) ||
                    (next && (next - current) / (1000 * 60 * 60 * 24) === 1)
                ) {
                    currentStreak++;
                } else {
                    break;
                }
            }
        
            setCurrentStreak(currentStreak);
        }
        


        if (name.toLowerCase() === 'leetcode') {
            const data = await loadSavedStats(name, username);
        
            setcodeforcesContestDetails([]);
        
            console.log(data);
        
            setBadges(data?.data?.badges);
        
            // Handle submission calendar
            if (data?.data?.submissionCalendar) {
                const calendarData = data.data.submissionCalendar;
                calendarData.sort((a, b) => new Date(a.date) - new Date(b.date));
        
                let currentStreak = 0;
                for (let i = calendarData.length - 1; i >= 0; i--) {
                    const current = new Date(calendarData[i].date);
                    const next = i < calendarData.length - 1 ? new Date(calendarData[i + 1].date) : null;
        
                    if (i === calendarData.length - 1 || (next && (next - current) / (1000 * 60 * 60 * 24) === 1)) {
                        currentStreak++;
                    } else {
                        break;
                    }
                }
        
                setSubmissionCalendar(calendarData);
                setCurrentStreak(currentStreak);
                setTotalSubmission(calendarData.length);
            } else {
                console.warn("Submission calendar is missing in API response.");
            }
        
            setDifficultyWiseAnalysis(data?.data?.totalQSolved);
            setTotalActiveDays(data?.data?.totalActiveDays);
            setLongestStreak(data?.data?.largestStreak);
            setTopicWiseAnalysisData(data?.data?.topicWiseQSolved);
            setTotalProblemsSolved(data?.data?.totalProblemsSolved);
            setlanguageWiseAnalysis(data?.data?.languagesSolved);
        }
        
    //fetching gfg data from databse
    if (name.toLowerCase() === 'geeksforgeeks') {
        const data = await loadSavedStats(name, username);
    
        setcodeforcesContestDetails([]);
        console.log(data);
    
        setBadges(data?.data?.badges);
    
        if (data?.data?.submissionCalendar) {
            const calendarData = data.data.submissionCalendar;
    
            calendarData.sort((a, b) => new Date(a.date) - new Date(b.date));
    
            let currentStreak = 0;
            for (let i = calendarData.length - 1; i >= 0; i--) {
                const current = new Date(calendarData[i].date);
                const next = i < calendarData.length - 1 ? new Date(calendarData[i + 1].date) : null;
    
                if (i === calendarData.length - 1 || (next && (next - current) / (1000 * 60 * 60 * 24) === 1)) {
                    currentStreak++;
                } else {
                    break;
                }
            }
    
            setSubmissionCalendar(calendarData);
            setCurrentStreak(currentStreak);
            setTotalSubmission(calendarData.length);
        } else {
            console.warn("Submission calendar is missing in GFG response.");
        }
    
        setTotalActiveDays(data?.data?.totalActiveDays);
        setLongestStreak(data?.data?.largestStreak);
        setTopicWiseAnalysisData(data?.data?.topicWiseQSolved);
        setDifficultyWiseAnalysis(data?.data?.totalQSolved);
        setlanguageWiseAnalysis(data?.data?.languagesSolved);
        setTotalProblemsSolved(data?.data?.totalProblemsSolved);
    }
    
    if (name.toLowerCase().trim() === 'coding ninjas') {
        console.log('Fetching Coding Ninjas data from database...');
        const data = await loadSavedStats(name, username);
    
        setcodeforcesContestDetails([]);
        console.log(data);
    
        setBadges(data?.data?.badges);
    
        if (data?.data?.submissionCalendar) {
            const calendarData = data.data.submissionCalendar;
    
            calendarData.sort((a, b) => new Date(a.date) - new Date(b.date));
    
            let currentStreak = 0;
            for (let i = calendarData.length - 1; i >= 0; i--) {
                const current = new Date(calendarData[i].date);
                const next = i < calendarData.length - 1 ? new Date(calendarData[i + 1].date) : null;
    
                if (i === calendarData.length - 1 || (next && (next - current) / (1000 * 60 * 60 * 24) === 1)) {
                    currentStreak++;
                } else {
                    break;
                }
            }
    
            setSubmissionCalendar(calendarData);
            setCurrentStreak(currentStreak);
    
            const totalSub = calendarData.reduce((total, value) => {
                const count = Number(value.count);
                return total + (isNaN(count) ? 0 : count);
            }, 0);
    
            setTotalSubmission(`${totalSub} submissions Total`);
        } else {
            console.warn("Submission calendar is missing in Coding Ninjas response.");
        }
    
        setTotalActiveDays(data?.data?.totalActiveDays);
        setLongestStreak(data?.data?.largestStreak);
        setTopicWiseAnalysisData(data?.data?.topicWiseQSolved);
        setDifficultyWiseAnalysis(data?.data?.totalQSolved);
        setlanguageWiseAnalysis(data?.data?.languagesSolved);
        setTotalProblemsSolved(data?.data?.totalProblemsSolved);
    }
    
    if (name.toLowerCase() === 'codeforces') {
        const data = await loadSavedStats(name, username);
    
        console.log("Codeforces", data);
    
        setBadges(data?.data?.badges);
    
        if (data?.data?.submissionCalendar) {
            const calendarData = data.data.submissionCalendar;
    
            calendarData.sort((a, b) => new Date(a.date) - new Date(b.date));
    
            let currentStreak = 0;
            for (let i = calendarData.length - 1; i >= 0; i--) {
                const current = new Date(calendarData[i].date);
                const next = i < calendarData.length - 1 ? new Date(calendarData[i + 1].date) : null;
    
                if (i === calendarData.length - 1 || (next && (next - current) / (1000 * 60 * 60 * 24) === 1)) {
                    currentStreak++;
                } else {
                    break;
                }
            }
    
            setSubmissionCalendar(calendarData);
            setCurrentStreak(currentStreak);
            setTotalSubmission(calendarData.length);
        } else {
            console.warn("Submission calendar is missing in Codeforces response.");
        }
    
        setDifficultyWiseAnalysis(data?.data?.totalQSolved);
        setTotalActiveDays(data?.data?.totalActiveDays);
        setLongestStreak(data?.data?.largestStreak);
        setTopicWiseAnalysisData(data?.data?.topicWiseQSolved);
        setTotalProblemsSolved(data?.data?.totalProblemsSolved);
        setlanguageWiseAnalysis(data?.data?.languagesSolved);
        setcodeforcesContestDetails(data?.data?.contestDetails);
    }

    if (['codechef', 'atcoder', 'hackerrank'].includes(name.toLowerCase().trim())) {
        const data = await loadSavedStats(name, username);
        setBadges(data?.data?.badges);
        const calendarData = data?.data?.submissionCalendar || [];
        calendarData.sort((a, b) => new Date(a.date) - new Date(b.date));
        let currentStreak = 0;
        for (let i = calendarData.length - 1; i >= 0; i--) {
            const current = new Date(calendarData[i].date);
            const next = i < calendarData.length - 1 ? new Date(calendarData[i + 1].date) : null;
            if (i === calendarData.length - 1 || (next && (next - current) / (1000 * 60 * 60 * 24) === 1)) currentStreak++;
            else break;
        }
        setSubmissionCalendar(calendarData);
        setCurrentStreak(currentStreak);
        setTotalSubmission(calendarData.reduce((sum, day) => sum + (Number(day.count) || 0), 0));
        setDifficultyWiseAnalysis(data?.data?.totalQSolved);
        setTotalActiveDays(data?.data?.totalActiveDays);
        setLongestStreak(data?.data?.largestStreak);
        setTopicWiseAnalysisData(data?.data?.topicWiseQSolved);
        setTotalProblemsSolved(data?.data?.totalProblemsSolved);
        setlanguageWiseAnalysis(data?.data?.languagesSolved);
        setcodeforcesContestDetails(data?.data?.contestDetails || []);
    }
    
}
catch(e){
    console.error("Dashboard stats failed to load:",e)
    setNotice({
        status: "error",
        title: "Stats not loaded",
        message: e.message,
    });
}
finally{
    setRightPaneLoading(false)
}
}

    return (
        <GlobalContext.Provider value={{ loggedIn, setLoggedIn ,loading,setLoading,accessToken,setAccessToken,userInfo,setUserInfo,redirectionPath,setRedirectionPath
            ,selectedPlatform,setSelectedPlatform,sideBar,setSideBar,handleSideBar,handlePlatformSelection,topicWiseAnalysisData,setTopicWiseAnalysisData,
            setSubmissionCalendar,submissionCalendar,postDataToDB,setTotalQSolved,totalQSolved,totalActiveDays,setTotalActiveDays,
            badges,setBadges,longestStreak,setLongestStreak,totalSubmission,setTotalSubmission,currentStreak,setCurrentStreak,
            data,setData,difficultyWiseAnalysis,setDifficultyWiseAnalysis,fetchDataFromDB,rightPaneLoading,setRightPaneLoading,notice,setNotice,
            setPlatformNameToDisplay,platformNameToDisplay,languageWiseAnalysis,setlanguageWiseAnalysis,platformDetailsofUser,setPlatformDetailsofUser,totalProblemsSolved,
            codeforcesContestDetails,codechefContestDetails
        }}>
            {children}
            <NoticeDialog />
        </GlobalContext.Provider>
    );
};

export default GlobalState;