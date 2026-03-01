import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Grid,
  Typography,
  Box,
  Button,
  Chip,
  Rating,
  Divider,
  Tab,
  Tabs,
  Card,
  CardContent,
  Avatar,
  TextField,
  CircularProgress,
  ImageList,
  ImageListItem,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  ShoppingCart,
  Visibility,
  OpenInNew,
  CheckCircle,
  Update,
  Support,
  Download,
  Star
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { marketplaceAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function MarketplaceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [purchaseDialog, setPurchaseDialog] = useState(false);
  const [reviewDialog, setReviewDialog] = useState(false);
  const [review, setReview] = useState({ rating: 5, review: '' });
  const [hasPurchased, setHasPurchased] = useState(false);

  useEffect(() => {
    fetchItem();
  }, [id]);

  const fetchItem = async () => {
    setLoading(true);
    try {
      const response = await marketplaceAPI.getById(id);
      setItem(response.data);
      
      // Check if current user has purchased
      if (user) {
        const purchased = response.data.purchases.some(
          p => p.buyer._id === user._id || p.buyer === user._id
        );
        setHasPurchased(purchased);
      }
    } catch (error) {
      console.error('Error fetching item:', error);
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    try {
      await marketplaceAPI.purchase(id);
      toast.success('Purchase successful! Check your purchases page to download.');
      setPurchaseDialog(false);
      fetchItem();
    } catch (error) {
      console.error('Error purchasing:', error);
      toast.error(error.response?.data?.message || 'Failed to purchase');
    }
  };

  const handleSubmitReview = async () => {
    try {
      await marketplaceAPI.addReview(id, review);
      toast.success('Review submitted successfully');
      setReviewDialog(false);
      setReview({ rating: 5, review: '' });
      fetchItem();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!item) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Project not found</Typography>
      </Container>
    );
  }

  const calculateDiscount = () => {
    if (!item.originalPrice || item.originalPrice <= item.price) return 0;
    return Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={4}>
        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
              {item.title}
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Rating value={item.averageRating} precision={0.5} readOnly />
              <Typography variant="body2">
                {item.averageRating.toFixed(1)} ({item.totalReviews} reviews)
              </Typography>
              <Chip label={item.category.replace('-', ' ')} />
            </Box>

            <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ShoppingCart fontSize="small" />
                <Typography variant="body2">{item.sales} sales</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Visibility fontSize="small" />
                <Typography variant="body2">{item.views} views</Typography>
              </Box>
            </Box>

            {/* Images */}
            <ImageList sx={{ width: '100%', mb: 3 }} cols={2} rowHeight={200}>
              {item.images.map((image, index) => (
                <ImageListItem key={index}>
                  <img
                    src={image}
                    alt={`${item.title} ${index + 1}`}
                    loading="lazy"
                    style={{ objectFit: 'cover' }}
                  />
                </ImageListItem>
              ))}
            </ImageList>

            {/* Tabs */}
            <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
              <Tab label="Description" />
              <Tab label="Features" />
              <Tab label={`Reviews (${item.totalReviews})`} />
            </Tabs>

            {/* Tab Content */}
            {tabValue === 0 && (
              <Box>
                <Typography variant="body1" paragraph>
                  {item.description}
                </Typography>

                <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                  Technologies Used
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                  {item.technologies.map((tech, index) => (
                    <Chip key={index} label={tech} />
                  ))}
                </Box>

                {item.demoUrl && (
                  <Button
                    variant="outlined"
                    startIcon={<OpenInNew />}
                    href={item.demoUrl}
                    target="_blank"
                    sx={{ mr: 2 }}
                  >
                    View Demo
                  </Button>
                )}

                {item.documentation && (
                  <Button
                    variant="outlined"
                    startIcon={<OpenInNew />}
                    href={item.documentation}
                    target="_blank"
                  >
                    Documentation
                  </Button>
                )}
              </Box>
            )}

            {tabValue === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Key Features
                </Typography>
                <Box component="ul">
                  {item.features.map((feature, index) => (
                    <Typography component="li" key={index} sx={{ mb: 1 }}>
                      {feature}
                    </Typography>
                  ))}
                </Box>
              </Box>
            )}

            {tabValue === 2 && (
              <Box>
                {hasPurchased && !item.ratings.some(r => {
                  const userId = r.user?._id || r.user;
                  const currentUserId = user._id;
                  return userId === currentUserId;
                }) && (
                  <Button
                    variant="contained"
                    onClick={() => setReviewDialog(true)}
                    sx={{ mb: 3 }}
                  >
                    Write a Review
                  </Button>
                )}

                {item.ratings && item.ratings.length === 0 ? (
                  <Alert severity="info">No reviews yet. Be the first to review this project!</Alert>
                ) : (
                  <Box>
                    {item.ratings.map((rating, index) => (
                      <Card key={index} sx={{ mb: 2 }}>
                        <CardContent>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                            <Avatar>{rating.user?.name?.[0] || 'U'}</Avatar>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="subtitle2">{rating.user?.name || 'Anonymous'}</Typography>
                              <Rating value={rating.rating || 0} size="small" readOnly />
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(rating.createdAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                          {rating.review && (
                            <Typography variant="body2" sx={{ mt: 1 }}>
                              {rating.review}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </Box>
                )}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, position: 'sticky', top: 20 }}>
            {/* Price */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="h3" color="primary">
                ${item.price}
              </Typography>
              {item.originalPrice && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography
                    variant="h6"
                    sx={{ textDecoration: 'line-through', color: 'text.secondary' }}
                  >
                    ${item.originalPrice}
                  </Typography>
                  <Chip
                    label={`${calculateDiscount()}% OFF`}
                    color="success"
                    size="small"
                  />
                </Box>
              )}
            </Box>

            {/* Purchase Button */}
            {hasPurchased ? (
              <Alert severity="success" icon={<CheckCircle />} sx={{ mb: 2 }}>
                You own this project
              </Alert>
            ) : (
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<ShoppingCart />}
                onClick={() => setPurchaseDialog(true)}
                sx={{ mb: 2 }}
              >
                Purchase Now
              </Button>
            )}

            <Divider sx={{ my: 2 }} />

            {/* What's Included */}
            <Typography variant="h6" gutterBottom>
              What's Included
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CheckCircle fontSize="small" color="success" />
                <Typography variant="body2">Source Code Files</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CheckCircle fontSize="small" color="success" />
                <Typography variant="body2">{item.license.replace('-', ' ')} License</Typography>
              </Box>
              {item.support.included && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Support fontSize="small" color="success" />
                  <Typography variant="body2">{item.support.duration} Support</Typography>
                </Box>
              )}
              {item.updates.included && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Update fontSize="small" color="success" />
                  <Typography variant="body2">{item.updates.duration} Updates</Typography>
                </Box>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Seller Info */}
            <Typography variant="h6" gutterBottom>
              About the Seller
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
              <Avatar sx={{ width: 50, height: 50 }}>
                {item.seller.name[0]}
              </Avatar>
              <Box>
                <Typography variant="subtitle1">{item.seller.name}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Star fontSize="small" color="primary" />
                  <Typography variant="body2">{item.seller.rating?.toFixed(1) || 'N/A'}</Typography>
                </Box>
              </Box>
            </Box>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => navigate(`/developer/${item.seller._id}`)}
            >
              View Profile
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* Purchase Dialog */}
      <Dialog open={purchaseDialog} onClose={() => setPurchaseDialog(false)}>
        <DialogTitle>Confirm Purchase</DialogTitle>
        <DialogContent>
          <Typography>
            You are about to purchase "{item.title}" for ${item.price}.
          </Typography>
          <Alert severity="info" sx={{ mt: 2 }}>
            This is a demo. In production, this would integrate with a payment gateway.
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPurchaseDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handlePurchase}>
            Confirm Purchase
          </Button>
        </DialogActions>
      </Dialog>

      {/* Review Dialog */}
      <Dialog open={reviewDialog} onClose={() => setReviewDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Write a Review</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography gutterBottom>Rating</Typography>
            <Rating
              value={review.rating}
              onChange={(e, value) => setReview({ ...review, rating: value })}
              size="large"
            />
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Your Review"
              value={review.review}
              onChange={(e) => setReview({ ...review, review: e.target.value })}
              sx={{ mt: 2 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmitReview}>
            Submit Review
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
