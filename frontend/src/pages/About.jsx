import React from 'react';

const About = () => {

  const containerStyle = {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '40px 20px',
    color: '#fff',
    textAlign: 'center'
  };

  const team = [
    {
      name: 'Sandeep Prajapati',
      image: '/sandeep.png'
    },
    {
      name: 'Anuj Awasthi',
      image: '/anuj.png'
    },
    {
      name: 'Sohan Anuragi',
      image: '/sohan.png'
    },
    {
      name: 'Raj Viskwkrma',
      image: '/raj.png'
    }
  ];

  const cardStyle = {
    background: '#18181b',
    padding: '25px 15px',
    borderRadius: '16px',
    border: '1px solid rgba(255,255,255,0.08)',
    boxShadow: '0 8px 25px rgba(0,0,0,0.3)'
  };

  const socialBtnStyle = {
    display: 'inline-block',
    margin: '8px',
    padding: '10px 20px',
    background: '#27272a',
    color: '#fff',
    borderRadius: '8px',
    textDecoration: 'none',
    border: '1px solid rgba(255,255,255,0.1)',
    transition: '0.3s'
  };

  return (
    <div style={containerStyle}>

      {/* About Us Heading */}

      <h1 style={{
        fontSize: '2.8rem',
        color: '#fff',
        marginBottom: '15px'
      }}>
        About Us
      </h1>

      <div style={{
        width: '70px',
        height: '4px',
        background: '#f97316',
        margin: '0 auto 30px',
        borderRadius: '5px'
      }} />


      {/* About ShopNest */}

      <div style={{
        maxWidth: '750px',
        margin: '0 auto 50px',
        background: '#18181b',
        padding: '30px',
        borderRadius: '16px',
        border: '1px solid rgba(255,255,255,0.05)'
      }}>

        <h2 style={{
          color: '#f97316',
          fontSize: '2rem',
          marginBottom: '20px'
        }}>
          Welcome to ShopNest
        </h2>

        <p style={{
          color: '#a1a1aa',
          fontSize: '1.1rem',
          lineHeight: '1.9'
        }}>
          ShopNest is your online shopping destination,
          designed to make shopping simple, convenient,
          and enjoyable. Explore a wide range of products,
          discover your favorite items, and enjoy a smooth
          shopping experience all in one place.
        </p>

        <p style={{
          color: '#a1a1aa',
          fontSize: '1.1rem',
          lineHeight: '1.9'
        }}>
          Our aim is to provide a user-friendly platform
          where customers can easily browse products,
          manage their shopping cart, place orders,
          and stay updated on their purchases.
        </p>

      </div>


      {/* Our Team */}

      <h2 style={{
        fontSize: '2.2rem',
        marginBottom: '30px',
        color: '#fff'
      }}>
        Meet Our Team
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '50px'
      }}>

        {team.map((member, index) => (

          <div key={index} style={cardStyle}>

            <img
              src={member.image}
              alt={member.name}
              style={{
                width: '140px',
                height: '140px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '4px solid #f97316',
                marginBottom: '20px'
              }}
            />

            <h3 style={{
              color: '#fff',
              fontSize: '1.2rem',
              margin: '0'
            }}>
              {member.name}
            </h3>

          </div>

        ))}

      </div>


      {/* Bottom Message */}

      <div style={{
        background: 'linear-gradient(135deg, #27272a, #18181b)',
        padding: '35px 20px',
        borderRadius: '16px',
        marginBottom: '50px'
      }}>

        <h2 style={{
          color: '#f97316',
          fontSize: '1.8rem',
          marginBottom: '15px'
        }}>
          Shop Smart. Shop Easy.
        </h2>

        <p style={{
          color: '#a1a1aa',
          fontSize: '1.1rem',
          lineHeight: '1.8',
          maxWidth: '650px',
          margin: '0 auto'
        }}>
          We believe shopping should be easy, enjoyable,
          and accessible to everyone. Thank you for
          choosing ShopNest and being a part of our journey.
        </p>

      </div>


      {/* Social Media Links */}

      <h2 style={{
        fontSize: '2rem',
        color: '#fff',
        marginBottom: '20px'
      }}>
        Connect With Us
      </h2>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '10px'
      }}>


        <a
          href="https://youtube.com/@officialknowledgepoint?si=FrzcCRLn46BD9iVI"
          target="_blank"
          rel="noreferrer"
          style={{
            ...socialBtnStyle,
            color: '#ef4444',
            borderColor: '#ef4444'
          }}
        >
          📺 YouTube
        </a>

        <a
          href="https://www.instagram.com/sandeep__07k?avpt=MWp3bTAwNWNvYXlneA=="
          target="_blank"
          rel="noreferrer"
          style={{
            ...socialBtnStyle,
            color: '#ec4899',
            borderColor: '#ec4899'
          }}
        >
          📸 Instagram
        </a>

        <a
          href="https://www.linkedin.com/in/sandeep-prajapati-809934441?utm_source=share_via&utm_content=profile&utm_medium=member_android"
          target="_blank"
          rel="noreferrer"
          style={{
            ...socialBtnStyle,
            color: '#3b82f6',
            borderColor: '#3b82f6'
          }}
        >
          💼 LinkedIn
        </a>

        <a
          href="https://wa.me/918516044970?text=Hello%20ShopNest%2C%20I%20need%20help"
          target="_blank"
          rel="noreferrer"
          style={{
            ...socialBtnStyle,
            color: '#10b981',
            borderColor: '#10b981'
          }}
        >
          💬 WhatsApp
        </a>


        <a
          href="mailto:shopnest@gmail.com?subject=ShopNest%20Enquiry&body=Hello%20ShopNest%2C%20I%20need%20help."
          target="_blank"
          rel="noreferrer"
          style={{
            ...socialBtnStyle,
            color: '#d4f63bd7',
            borderColor: '#e6f63bc9'
          }}
        >

          📧 Gmail

        </a>


        <a
          href="https://github.com/sand22-coder"
          target="_blank"
          rel="noreferrer"
          style={{
            ...socialBtnStyle,
            color: '#d43bf6d7',
            borderColor: '#f63bedc9'
          }}
        >

          🐙 GitHub

        </a>

      </div>

    </div>
  );
};

export default About;